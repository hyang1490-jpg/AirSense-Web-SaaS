import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ReportList, { type HistoryRecord } from "./ReportList";

// NOTE: 强制动态渲染，禁止构建时预渲染（需要读取用户 session）
export const dynamic = "force-dynamic";

/**
 * 历史报告页 — 服务端组件
 * 从 Supabase 拉取当前用户的 analysis_history，传给客户端列表组件渲染
 */
export default async function ReportsPage() {
  let records: HistoryRecord[] = [];
  let fetchError: string | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("analysis_history")
      .select("id, scene, mode, result, rag_hits, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      // 常见原因：表还未建（未执行 SQL），此时显示友好提示
      console.error("[ReportsPage] 查询 analysis_history 失败:", error.message);
      fetchError = error.message;
    } else {
      records = (data ?? []) as HistoryRecord[];
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[ReportsPage] 意外错误:", msg);
    fetchError = msg;
  }

  const totalCount = records.length;
  const harmonyCount = records.filter((r) => r.mode === "harmony").length;
  const awakeningCount = records.filter((r) => r.mode === "awakening").length;
  const ragHitCount = records.filter((r) => r.rag_hits > 0).length;

  return (
    <div className="p-6 lg:p-8 grid-bg min-h-screen">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">历史报告</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            ANALYSIS HISTORY · REPORT ARCHIVE
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/50">
          <div className={`w-1.5 h-1.5 rounded-full ${fetchError ? "bg-danger-red" : "bg-cyber-green animate-pulse-glow"}`} />
          <span className="text-xs font-mono text-muted-foreground">
            {fetchError ? "DB: ERROR" : "STORAGE: ONLINE"}
          </span>
        </div>
      </div>

      {/* 错误提示（通常是表还未建） */}
      {fetchError && (
        <div className="mb-6 card-glow rounded-lg p-5 bg-danger-red/5 border border-danger-red/30">
          <p className="text-xs font-mono text-danger-red mb-1">⚠ 数据库查询失败</p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {fetchError.includes("relation") || fetchError.includes("does not exist")
              ? "analysis_history 表尚未创建。请在 Supabase SQL Editor 执行 supabase/analysis_history.sql 后刷新此页。"
              : fetchError}
          </p>
        </div>
      )}

      {/* 统计概览 */}
      {!fetchError && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "总记录数", value: totalCount, color: "text-foreground" },
            { label: "HARMONY 分析", value: harmonyCount, color: "text-cyber-green" },
            { label: "AWAKENING 分析", value: awakeningCount, color: "text-danger-red" },
            { label: "RAG 命中场次", value: ragHitCount, color: "text-cyber-cyan" },
          ].map((stat) => (
            <div key={stat.label} className="card-glow rounded-lg p-4 bg-card/80 backdrop-blur-sm">
              <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">
                {stat.label.toUpperCase()}
              </p>
              <p className={`text-2xl font-bold font-mono ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 历史记录列表（客户端组件） */}
      {!fetchError && <ReportList records={records} />}

      {/* 底部跳转 */}
      <div className="mt-6 text-center">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-mono text-cyber-cyan hover:opacity-80 transition-opacity"
        >
          ← 返回分析控制台
        </Link>
      </div>
    </div>
  );
}
