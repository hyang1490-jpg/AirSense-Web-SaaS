"use client";

import { useState } from "react";

/* ============================================================
   类型定义（与 /api/analyze 返回结构对齐）
   ============================================================ */

export interface HistoryRecord {
  id: string;
  scene: string;
  mode: "harmony" | "awakening";
  result: Record<string, unknown>;
  rag_hits: number;
  created_at: string;
}

/* ============================================================
   工具函数
   ============================================================ */

/** 格式化时间为本地可读字符串 */
function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** 场景文字截取（超出部分用省略号） */
function truncate(text: string, max = 55): string {
  return text.length <= max ? text : text.slice(0, max) + "…";
}

/* ============================================================
   展开后的结果详情
   ============================================================ */

function ResultDetail({ mode, result }: { mode: "harmony" | "awakening"; result: Record<string, unknown> }) {
  if (mode === "harmony") {
    const r = result as {
      scene_analysis?: string;
      air_reading?: string;
      strategies?: Array<{ style?: string; sample_response?: string; risk_level?: string }>;
      advice?: string;
      eq_score?: number;
    };

    return (
      <div className="space-y-4 text-sm">
        {r.scene_analysis && (
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">場景解読</p>
            <p className="leading-relaxed text-foreground/90">{r.scene_analysis}</p>
          </div>
        )}
        {r.air_reading && (
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">読み空気 · AIR READING</p>
            <p className="leading-relaxed text-foreground/90">{r.air_reading}</p>
          </div>
        )}
        {r.strategies && r.strategies.length > 0 && (
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-2">应对策略</p>
            <div className="space-y-2">
              {r.strategies.map((s, i) => (
                <div key={i} className="bg-background/40 rounded p-3 border border-border/40">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono text-cyber-green">{s.style}</span>
                    {s.risk_level && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        s.risk_level === "低"
                          ? "bg-cyber-green/10 text-cyber-green"
                          : s.risk_level === "中"
                          ? "bg-yellow-500/10 text-yellow-400"
                          : "bg-danger-red/10 text-danger-red"
                      }`}>RISK: {s.risk_level}</span>
                    )}
                  </div>
                  {s.sample_response && (
                    <p className="text-xs text-muted-foreground italic">"{s.sample_response}"</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {r.advice && (
          <div className="bg-cyber-green/5 border border-cyber-green/20 rounded p-3">
            <p className="text-[10px] font-mono text-cyber-green mb-1">✦ CORE ADVICE</p>
            <p className="leading-relaxed text-foreground/90">{r.advice}</p>
          </div>
        )}
        {r.eq_score !== undefined && (
          <p className="text-xs font-mono text-muted-foreground">EQ 评分: <span className="text-cyber-cyan">{r.eq_score}</span></p>
        )}
      </div>
    );
  }

  // 觉醒模式
  const r = result as {
    analysis?: string;
    power_map?: string;
    exchange_analysis?: string;
    threat_level?: number;
    risk_probability?: string;
    cognitive_biases?: Array<{ bias_name?: string; severity?: string; impact?: string }>;
    decisions?: string[];
  };

  return (
    <div className="space-y-4 text-sm">
      {r.threat_level !== undefined && (
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground">THREAT_LV:</span>
          <span className="text-danger-red font-mono font-bold">{r.threat_level}</span>
        </div>
      )}
      {r.analysis && (
        <div>
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">深度人性分析</p>
          <p className="leading-relaxed text-foreground/90">{r.analysis}</p>
        </div>
      )}
      {r.power_map && (
        <div>
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">权力地图 · POWER MAP</p>
          <p className="leading-relaxed text-foreground/90">{r.power_map}</p>
        </div>
      )}
      {r.exchange_analysis && (
        <div>
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">社会交换分析</p>
          <p className="leading-relaxed text-foreground/90">{r.exchange_analysis}</p>
        </div>
      )}
      {r.cognitive_biases && r.cognitive_biases.length > 0 && (
        <div>
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-2">认知偏差检测</p>
          <div className="space-y-1.5">
            {r.cognitive_biases.map((b, i) => (
              <div key={i} className="flex items-start gap-2">
                {b.severity && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                    b.severity === "极高" ? "bg-danger-red/20 text-danger-red"
                    : b.severity === "高"  ? "bg-orange-500/20 text-orange-400"
                    : "bg-yellow-500/20 text-yellow-400"
                  }`}>{b.severity}</span>
                )}
                <div>
                  <p className="text-xs font-medium">{b.bias_name}</p>
                  {b.impact && <p className="text-xs text-muted-foreground">{b.impact}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {r.decisions && r.decisions.length > 0 && (
        <div>
          <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-2">决策方案矩阵</p>
          <div className="space-y-1.5">
            {r.decisions.map((d, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-[10px] font-mono text-danger-red shrink-0 mt-0.5">[{String.fromCharCode(65 + i)}]</span>
                <p className="text-xs leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {r.risk_probability && (
        <div className="bg-danger-red/5 border border-danger-red/20 rounded p-3">
          <p className="text-[10px] font-mono text-danger-red mb-1">⚠ RISK PROBABILITY</p>
          <p className="text-xs leading-relaxed text-foreground/90">{r.risk_probability}</p>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   主组件：历史记录列表（客户端，处理展开交互）
   ============================================================ */

export default function ReportList({ records }: { records: HistoryRecord[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (records.length === 0) {
    return (
      <div className="card-glow rounded-lg p-12 bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full border-2 border-border flex items-center justify-center mb-4">
          <span className="text-2xl font-mono text-muted-foreground">◇</span>
        </div>
        <p className="text-sm font-mono text-muted-foreground">暂无分析记录</p>
        <p className="text-xs text-muted-foreground/60 mt-1">完成一次分析后，记录将自动归档至此</p>
      </div>
    );
  }

  return (
    <div className="card-glow rounded-lg bg-card/80 backdrop-blur-sm overflow-hidden">
      {/* 列表头 */}
      <div className="px-6 py-3 border-b border-border flex items-center gap-4">
        <span className="text-[10px] font-mono text-muted-foreground tracking-wider w-32">时间</span>
        <span className="text-[10px] font-mono text-muted-foreground tracking-wider w-24">模式</span>
        <span className="text-[10px] font-mono text-muted-foreground tracking-wider flex-1">场景摘要</span>
        <span className="text-[10px] font-mono text-muted-foreground tracking-wider w-12 text-right">RAG</span>
      </div>

      {/* 记录行 */}
      <div className="divide-y divide-border">
        {records.map((rec) => {
          const isExpanded = expandedId === rec.id;
          const isHarmony = rec.mode === "harmony";

          return (
            <div key={rec.id}>
              {/* 摘要行 — 点击展开/收起 */}
              <button
                className="w-full px-6 py-4 flex items-center gap-4 hover:bg-card/60 transition-colors text-left group"
                onClick={() => setExpandedId(isExpanded ? null : rec.id)}
              >
                {/* 时间 */}
                <span className="text-xs font-mono text-muted-foreground w-32 shrink-0">
                  {formatDate(rec.created_at)}
                </span>

                {/* 模式徽标 */}
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded w-24 shrink-0 text-center ${
                  isHarmony
                    ? "bg-cyber-green/10 text-cyber-green"
                    : "bg-danger-red/10 text-danger-red"
                }`}>
                  {isHarmony ? "HARMONY" : "AWAKENING"}
                </span>

                {/* 场景摘要 */}
                <span className="text-sm text-foreground/80 flex-1 min-w-0">
                  {truncate(rec.scene)}
                </span>

                {/* RAG 命中数 */}
                <span className={`text-[10px] font-mono w-12 text-right shrink-0 ${
                  rec.rag_hits > 0 ? "text-cyber-cyan" : "text-muted-foreground/40"
                }`}>
                  {rec.rag_hits > 0 ? `+${rec.rag_hits}` : "—"}
                </span>

                {/* 展开箭头 */}
                <span className={`text-xs font-mono text-muted-foreground ml-2 transition-transform duration-200 ${
                  isExpanded ? "rotate-90" : ""
                } group-hover:text-foreground`}>
                  ▶
                </span>
              </button>

              {/* 展开内容 */}
              {isExpanded && (
                <div className="px-6 pb-6 pt-2 bg-background/30 border-t border-border/40">
                  {/* 场景全文 */}
                  <div className="mb-4 bg-card/60 rounded p-3 border border-border/40">
                    <p className="text-[10px] font-mono text-muted-foreground tracking-wider mb-1">完整场景</p>
                    <p className="text-sm leading-relaxed text-foreground/90">{rec.scene}</p>
                  </div>
                  {/* 分析结果 */}
                  <ResultDetail mode={rec.mode} result={rec.result} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
