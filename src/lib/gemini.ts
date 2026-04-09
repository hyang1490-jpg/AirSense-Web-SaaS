import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Gemini SDK 懒初始化
 * NOTE: 延迟实例化避免构建时因缺少环境变量报错
 */
let genAIInstance: GoogleGenerativeAI | null = null;

export function getGenAI(): GoogleGenerativeAI {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    genAIInstance = new GoogleGenerativeAI(apiKey);
  }
  return genAIInstance;
}

/** 模型优先级列表 — 按质量从高到低排列 */
const MODEL_CHAIN = ["gemini-2.5-flash", "gemini-2.5-flash-lite"] as const;

/**
 * 获取 Gemini 模型实例
 * @param systemInstruction 系统指令（Prompt 角色设定）
 * @param modelName 指定模型名（可选，默认从 MODEL_CHAIN 取第一个）
 */
export function getGeminiModel(systemInstruction: string, modelName?: string) {
  const genAI = getGenAI();
  return genAI.getGenerativeModel({
    model: modelName || MODEL_CHAIN[0],
    systemInstruction,
    generationConfig: {
      // NOTE: 强制 JSON 输出
      responseMimeType: "application/json",
      temperature: 0.7,
      maxOutputTokens: 4096,
    },
  });
}

/**
 * 带 fallback 的 Gemini 调用
 * 按 MODEL_CHAIN 顺序尝试，遇到 404/429 自动降级
 *
 * @param systemInstruction 系统 Prompt
 * @param userMessage 用户消息
 * @returns Gemini 原始文本响应
 */
export async function callGeminiWithFallback(
  systemInstruction: string,
  userMessage: string
): Promise<string> {
  let lastError: Error | null = null;

  for (const modelName of MODEL_CHAIN) {
    try {
      console.log(`[AirSense] Trying model: ${modelName}`);
      const model = getGeminiModel(systemInstruction, modelName);
      const result = await model.generateContent(userMessage);
      console.log(`[AirSense] Success with model: ${modelName}`);
      return result.response.text();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const msg = lastError.message.toLowerCase();

      // 仅对 404(模型不存在) 和 429(配额限制) 进行 fallback
      const isRetryable = msg.includes("404") || msg.includes("not found") ||
        msg.includes("429") || msg.includes("resource exhausted") ||
        msg.includes("quota");

      if (isRetryable) {
        console.warn(`[AirSense] Model ${modelName} failed (${lastError.message}), trying next...`);
        continue;
      }

      // 非可重试错误直接抛出
      throw lastError;
    }
  }

  // 所有模型都失败
  throw lastError || new Error("All models exhausted");
}
