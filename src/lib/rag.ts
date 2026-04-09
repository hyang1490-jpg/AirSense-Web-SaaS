/**
 * AirSense RAG 模块
 *
 * 职责：
 *   1. generateEmbedding  — 调用 Gemini text-embedding-004 生成 768 维向量
 *   2. retrieveRelevantDocs — 向 Supabase pgvector 发起余弦相似度检索
 *   3. buildRagContext    — 将检索结果格式化为可注入 system prompt 的文本块
 *
 * 错误策略：
 *   所有步骤均静默降级 —— 检索失败时返回空结果，
 *   不阻断主流程（AI 分析在无 RAG 上下文的情况下仍可继续）。
 */

import { getGenAI } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";

// ============================================================
// 常量
// ============================================================

/** Gemini 嵌入模型（3072 维，与 documents 表 vector(3072) 对齐） */
const EMBEDDING_MODEL = "gemini-embedding-001";

/** 默认相似度阈值（余弦相似度，0~1）*/
const DEFAULT_MATCH_THRESHOLD = 0.70;

/** 默认最大返回文档数 */
const DEFAULT_MATCH_COUNT = 3;

// ============================================================
// 类型定义
// ============================================================

export interface DocumentMatch {
  id: string;
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

// ============================================================
// 1. Embedding 生成
// ============================================================

/**
 * 将文本转为 768 维向量
 * @param text 待向量化的文本（建议 < 2048 tokens）
 * @returns 浮点数数组，长度 768
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

// ============================================================
// 2. 向量相似度检索
// ============================================================

/**
 * 用查询文本检索知识库中最相关的文档片段
 *
 * @param query          用户输入的场景描述
 * @param matchCount     最多返回条数（默认 3）
 * @param matchThreshold 相似度下限（默认 0.70）
 * @returns 文档匹配列表，相似度降序；失败时返回 []
 */
export async function retrieveRelevantDocs(
  query: string,
  matchCount: number = DEFAULT_MATCH_COUNT,
  matchThreshold: number = DEFAULT_MATCH_THRESHOLD
): Promise<DocumentMatch[]> {
  try {
    // Step 1: 生成查询向量
    const embedding = await generateEmbedding(query);

    // Step 2: 调用 Supabase RPC match_documents
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("match_documents", {
      query_embedding: embedding,
      match_threshold: matchThreshold,
      match_count: matchCount,
    });

    if (error) {
      // 常见原因：pgvector 未启用、表不存在（知识库尚未初始化）
      // 静默降级，不暴露给用户
      console.warn("[RAG] match_documents RPC 失败:", error.message);
      return [];
    }

    return (data as DocumentMatch[]) ?? [];
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[RAG] retrieveRelevantDocs 异常（已降级）:", msg);
    return [];
  }
}

// ============================================================
// 3. RAG Context 构建
// ============================================================

/**
 * 将检索到的文档格式化为 system prompt 注入块
 *
 * 当知识库为空或检索未命中时返回空字符串，调用方可直接拼接：
 *   const finalPrompt = systemPrompt + buildRagContext(docs);
 *
 * @param docs 来自 retrieveRelevantDocs 的结果
 * @returns 格式化的上下文字符串（含段落标题）
 */
export function buildRagContext(docs: DocumentMatch[]): string {
  if (docs.length === 0) return "";

  const sections = docs.map(
    (doc, i) =>
      `[参考片段 ${i + 1}｜相关度 ${(doc.similarity * 100).toFixed(1)}%]\n${doc.content}`
  );

  return [
    "",
    "",
    "# 知识库参考（RAG 检索结果）",
    "以下内容来自系统知识库，与当前场景高度相关，请在分析时优先参考：",
    "",
    sections.join("\n\n"),
    "",
    "---",
  ].join("\n");
}
