import { NextResponse } from "next/server";
import { callGeminiWithFallback } from "@/lib/gemini";
import {
  HARMONY_SYSTEM_PROMPT,
  AWAKENING_SYSTEM_PROMPT,
  buildUserPrompt,
} from "@/lib/prompts";
import { retrieveRelevantDocs, buildRagContext } from "@/lib/rag";
import { createClient } from "@/lib/supabase/server";

// NOTE: 强制动态路由，禁止构建时预渲染
export const dynamic = "force-dynamic";

type AnalyzeMode = "harmony" | "awakening";

interface AnalyzeRequest {
  scene: string;
  mode: AnalyzeMode;
}

/**
 * POST /api/analyze
 * 核心分析端点 — 接收场景描述 + 模式，调用 Gemini 返回结构化 JSON
 * NOTE: 内置模型 fallback 链：gemini-2.5-flash → gemini-2.5-flash-lite
 */
export async function POST(request: Request) {
  try {
    // 认证检查
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "未认证，请先登录" },
        { status: 401 }
      );
    }

    // 解析请求体
    const body = (await request.json()) as AnalyzeRequest;
    const { scene, mode } = body;

    if (!scene || !scene.trim()) {
      return NextResponse.json(
        { error: "场景描述不能为空" },
        { status: 400 }
      );
    }

    if (mode !== "harmony" && mode !== "awakening") {
      return NextResponse.json(
        { error: "无效的分析模式，必须是 harmony 或 awakening" },
        { status: 400 }
      );
    }

    // 根据模式选择系统 Prompt
    const baseSystemPrompt =
      mode === "harmony" ? HARMONY_SYSTEM_PROMPT : AWAKENING_SYSTEM_PROMPT;

    // RAG 检索：用场景描述查询知识库，注入最相关的 3 段上下文
    // NOTE: 静默降级 —— 知识库为空或检索失败时 ragContext 为空字符串，不影响主流程
    const ragDocs = await retrieveRelevantDocs(scene);
    const ragContext = buildRagContext(ragDocs);
    if (ragDocs.length > 0) {
      console.log(`[AirSense] RAG 命中 ${ragDocs.length} 条文档，相似度: ${ragDocs.map(d => (d.similarity * 100).toFixed(1) + "%").join(", ")}`);
    }

    // 将 RAG 上下文追加到 system prompt 尾部
    const systemPrompt = baseSystemPrompt + ragContext;

    // 构造用户消息
    const userMessage = buildUserPrompt(scene, mode);

    // 调用 Gemini（带 fallback 链）
    const responseText = await callGeminiWithFallback(systemPrompt, userMessage);

    // 解析 Gemini 返回的 JSON
    // Gemini 偶尔将 JSON 包裹在 markdown 代码块中（```json ... ``` 或 ``` ... ```）
    // 先 strip 掉代码块标记再解析
    let analysisResult;
    try {
      const cleaned = responseText
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
      analysisResult = JSON.parse(cleaned);
    } catch {
      console.error("Gemini returned non-JSON response:", responseText);
      return NextResponse.json(
        { error: "AI 分析结果解析失败，请重试" },
        { status: 502 }
      );
    }

    // 分析成功后异步写入历史记录 — 静默降级，不阻断响应
    supabase
      .from("analysis_history")
      .insert({
        user_id: user.id,
        scene: scene.trim(),
        mode,
        result: analysisResult,
        rag_hits: ragDocs.length,
      })
      .then(({ error: dbError }) => {
        if (dbError) {
          console.warn("[AirSense] 写入分析历史失败:", dbError.message);
        }
      });

    // 包装响应 — 统一格式
    const response = {
      mode,
      timestamp: new Date().toISOString(),
      result: analysisResult,
    };

    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "分析请求处理失败";
    const msgLower = message.toLowerCase();
    console.error("Analyze API error:", message);

    // 针对配额/限流错误返回友好提示
    if (
      msgLower.includes("429") ||
      msgLower.includes("quota") ||
      msgLower.includes("resource exhausted") ||
      msgLower.includes("rate limit")
    ) {
      return NextResponse.json(
        {
          error:
            "Billing 同步中，API 配额尚未生效。请等待 10 分钟后重试。",
        },
        { status: 429 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

