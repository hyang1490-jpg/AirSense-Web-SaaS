/**
 * RAG 功能测试脚本
 * 用法: npx tsx scripts/test-rag.ts
 *
 * 直接调用 Gemini Embedding + Supabase match_documents，
 * 不经过 HTTP 层和认证，用于快速验证 RAG 管线是否正常。
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "fs";

// ── 读取 .env.local ───────────────────────────────────────────
function loadEnv() {
  const raw = require("fs").readFileSync(".env.local", "utf-8");
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    process.env[key] = val;
  }
}
loadEnv();

// ── 常量 ───────────────────────────────────────────────────────
const SCENE = "上司在会议上当众夸我工作做得好，然后紧接着把一个很难的项目塞给我";
const EMBEDDING_MODEL = "gemini-embedding-001";
const MATCH_THRESHOLD = 0.70;
const MATCH_COUNT = 3;

// ── 工具函数 ───────────────────────────────────────────────────
function ok(msg: string) {
  console.log(`\x1b[32m✓\x1b[0m ${msg}`);
}
function warn(msg: string) {
  console.log(`\x1b[33m⚠\x1b[0m ${msg}`);
}
function fail(msg: string) {
  console.log(`\x1b[31m✗\x1b[0m ${msg}`);
}
function info(msg: string) {
  console.log(`  \x1b[36m→\x1b[0m ${msg}`);
}

// ── 主流程 ────────────────────────────────────────────────────
async function main() {
  console.log("=".repeat(60));
  console.log("AirSense RAG 管线测试");
  console.log("=".repeat(60));
  console.log(`场景: "${SCENE}"`);
  console.log();

  // ── STEP 1: 环境变量检查 ────────────────────────────────────
  console.log("[Step 1] 环境变量检查");
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!GEMINI_API_KEY) { fail("GEMINI_API_KEY 未设置"); process.exit(1); }
  if (!SUPABASE_URL)   { fail("NEXT_PUBLIC_SUPABASE_URL 未设置"); process.exit(1); }
  if (!SERVICE_ROLE_KEY) { fail("SUPABASE_SERVICE_ROLE_KEY 未设置"); process.exit(1); }
  ok("环境变量齐全");
  console.log();

  // ── STEP 2: Embedding 生成 ──────────────────────────────────
  console.log("[Step 2] Gemini Embedding 测试");
  info(`模型: ${EMBEDDING_MODEL}`);

  let embedding: number[] = [];
  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: EMBEDDING_MODEL });
    const result = await model.embedContent(SCENE);
    embedding = result.embedding.values;
    ok(`Embedding 生成成功，维度: ${embedding.length}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    fail(`Embedding 生成失败: ${msg}`);
    console.log();
    console.log("  RAG 管线无法继续（embedding 失败）");
    process.exit(1);
  }
  console.log();

  // ── STEP 3: Supabase match_documents RPC ────────────────────
  console.log("[Step 3] Supabase 向量检索测试");
  info(`Supabase URL: ${SUPABASE_URL}`);
  info(`阈值: ${MATCH_THRESHOLD}，最多返回: ${MATCH_COUNT} 条`);

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  try {
    const { data, error } = await supabase.rpc("match_documents", {
      query_embedding: embedding,
      match_threshold: MATCH_THRESHOLD,
      match_count: MATCH_COUNT,
    });

    if (error) {
      fail(`RPC 失败: ${error.message}`);
      info("常见原因: pgvector 未启用、知识库表不存在、向量维度不匹配");
      process.exit(1);
    }

    const docs = (data ?? []) as Array<{
      id: string;
      content: string;
      metadata: Record<string, unknown>;
      similarity: number;
    }>;

    if (docs.length === 0) {
      warn("RAG 未命中（0 条结果）— 知识库为空或没有高于阈值的片段");
      info(`尝试降低 MATCH_THRESHOLD（当前: ${MATCH_THRESHOLD}）或先执行 seed-rag 脚本填充知识库`);
    } else {
      // 模拟 route.ts 里的 console.log
      console.log(
        `[AirSense] RAG 命中 ${docs.length} 条文档，相似度: ${docs.map(d => (d.similarity * 100).toFixed(1) + "%").join(", ")}`
      );
      ok(`RAG 命中 ${docs.length} 条文档`);
      for (const [i, doc] of docs.entries()) {
        info(`[${i + 1}] similarity=${(doc.similarity * 100).toFixed(1)}%  id=${doc.id}`);
        info(`    ${doc.content.slice(0, 80).replace(/\n/g, " ")}…`);
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    fail(`Supabase RPC 异常: ${msg}`);
    process.exit(1);
  }

  console.log();
  console.log("=".repeat(60));
  console.log("测试完成");
  console.log("=".repeat(60));
}

main().catch((err) => {
  console.error("未捕获异常:", err);
  process.exit(1);
});
