import Link from "next/link";

export default function AnalyzePage() {
  const features = [
    { label: "批量场景分析", desc: "上传多个场景，批量输出结构化报告" },
    { label: "历史对比模式", desc: "与历史分析结果横向对比，追踪策略演变" },
    { label: "导出 PDF 报告", desc: "将分析结果导出为可分享的专业报告" },
    { label: "自定义 Prompt", desc: "PRO 用户可调整分析框架与维度权重" },
  ];

  return (
    <div className="p-6 lg:p-8 grid-bg min-h-screen">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">高级分析引擎</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            ADVANCED ANALYSIS ENGINE · BATCH MODE
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/50">
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse-glow" />
          <span className="text-xs font-mono text-muted-foreground">
            MODULE: PENDING
          </span>
        </div>
      </div>

      {/* Coming Soon 主卡片 */}
      <div className="card-glow rounded-lg p-10 bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center text-center mb-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse-glow" />
          <span className="text-xs font-mono tracking-wider text-muted-foreground">
            SYSTEM STATUS
          </span>
        </div>

        <div className="w-16 h-16 rounded-full border-2 border-cyber-cyan/30 flex items-center justify-center mb-6">
          <span className="text-3xl font-mono text-cyber-cyan">◈</span>
        </div>

        <h2 className="text-xl font-bold glow-cyan mb-2">高级分析引擎开发中</h2>
        <p className="text-sm text-muted-foreground max-w-md leading-relaxed mb-6">
          批量分析、历史对比与 PDF 导出功能正在构建中。当前请前往控制台使用单场景分析模式。
        </p>

        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/20">
          <span className="text-xs font-mono text-cyber-cyan tracking-wider">ESTIMATED: Q3 2025</span>
        </div>
      </div>

      {/* 功能预告列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {features.map((feat, i) => (
          <div
            key={i}
            className="card-glow rounded-lg p-5 bg-card/80 backdrop-blur-sm opacity-60"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                LOCKED
              </span>
              <span className="text-sm font-mono text-foreground">{feat.label}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>

      {/* 跳转回控制台 */}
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
