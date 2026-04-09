import Link from "next/link";

export default function ReportsPage() {
  const mockReports = [
    { id: "RPT-001", mode: "HARMONY", date: "2025-04-08", status: "LOCKED" },
    { id: "RPT-002", mode: "AWAKENING", date: "2025-04-07", status: "LOCKED" },
    { id: "RPT-003", mode: "HARMONY", date: "2025-04-05", status: "LOCKED" },
  ];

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
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse-glow" />
          <span className="text-xs font-mono text-muted-foreground">
            STORAGE: OFFLINE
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
          <span className="text-3xl font-mono text-cyber-cyan">◇</span>
        </div>

        <h2 className="text-xl font-bold glow-cyan mb-2">历史报告模块开发中</h2>
        <p className="text-sm text-muted-foreground max-w-md leading-relaxed mb-6">
          分析记录持久化存储正在接入。完成后，所有分析报告将自动归档，支持检索与回溯。
        </p>

        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/20">
          <span className="text-xs font-mono text-cyber-cyan tracking-wider">ESTIMATED: Q3 2025</span>
        </div>
      </div>

      {/* 占位报告列表 */}
      <div className="card-glow rounded-lg bg-card/80 backdrop-blur-sm overflow-hidden opacity-50">
        <div className="px-6 py-4 border-b border-border flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
          <span className="text-xs font-mono tracking-wider text-muted-foreground">
            RECENT REPORTS — PREVIEW
          </span>
        </div>
        <div className="divide-y divide-border">
          {mockReports.map((report) => (
            <div
              key={report.id}
              className="px-6 py-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono text-muted-foreground">{report.id}</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    report.mode === "HARMONY"
                      ? "bg-cyber-green/10 text-cyber-green"
                      : "bg-danger-red/10 text-danger-red"
                  }`}
                >
                  {report.mode}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono text-muted-foreground">{report.date}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  {report.status}
                </span>
              </div>
            </div>
          ))}
        </div>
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
