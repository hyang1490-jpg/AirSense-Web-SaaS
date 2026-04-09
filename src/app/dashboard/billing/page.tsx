import Link from "next/link";

export default function BillingPage() {
  const plans = [
    {
      key: "free",
      label: "FREE",
      price: "¥0",
      color: "text-muted-foreground",
      borderColor: "border-border",
      features: ["和谐模式完整输出", "觉醒模式基础分析", "每日 5 次调用"],
      current: true,
    },
    {
      key: "pro",
      label: "PRO",
      price: "¥49",
      period: "/ 月",
      color: "text-cyber-cyan",
      borderColor: "border-cyber-cyan/30",
      features: [
        "和谐模式完整输出",
        "觉醒模式完整输出（含认知偏差 + 决策矩阵）",
        "每日 50 次调用",
        "历史报告归档",
      ],
      current: false,
    },
    {
      key: "flagship",
      label: "FLAGSHIP",
      price: "¥199",
      period: "/ 月",
      color: "text-danger-red",
      borderColor: "border-danger-red/30",
      features: [
        "PRO 全部权益",
        "批量场景分析",
        "PDF 报告导出",
        "无限调用次数",
        "自定义 Prompt 权重",
      ],
      current: false,
    },
  ];

  return (
    <div className="p-6 lg:p-8 grid-bg min-h-screen">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">订阅管理</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            SUBSCRIPTION · BILLING MANAGEMENT
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/50">
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse-glow" />
          <span className="text-xs font-mono text-muted-foreground">
            STRIPE: PENDING CONFIG
          </span>
        </div>
      </div>

      {/* Coming Soon 提示 */}
      <div className="card-glow rounded-lg p-5 bg-cyber-cyan/5 border-cyber-cyan/20 mb-6 flex items-center gap-4">
        <div className="w-8 h-8 rounded-full border border-cyber-cyan/30 flex items-center justify-center shrink-0">
          <span className="text-cyber-cyan text-sm">⚙</span>
        </div>
        <div>
          <p className="text-sm font-mono text-cyber-cyan">支付模块配置中</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Stripe Price ID 待接入。完成后即可在此直接升级订阅，无需离开控制台。
          </p>
        </div>
      </div>

      {/* 订阅计划卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {plans.map((plan) => (
          <div
            key={plan.key}
            className={`card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm border ${plan.borderColor} relative`}
          >
            {plan.current && (
              <div className="absolute top-4 right-4 text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                CURRENT
              </div>
            )}
            <p className={`text-xs font-mono tracking-widest mb-2 ${plan.color}`}>
              {plan.label}
            </p>
            <div className="flex items-baseline gap-1 mb-4">
              <span className={`text-3xl font-bold font-mono ${plan.color}`}>
                {plan.price}
              </span>
              {plan.period && (
                <span className="text-xs text-muted-foreground font-mono">
                  {plan.period}
                </span>
              )}
            </div>
            <ul className="space-y-2 mb-6">
              {plan.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className={`mt-0.5 shrink-0 ${plan.color}`}>■</span>
                  {feat}
                </li>
              ))}
            </ul>
            <button
              disabled
              className={`w-full py-2 rounded-md text-xs font-mono tracking-wider border transition-opacity disabled:opacity-40 disabled:cursor-not-allowed ${
                plan.current
                  ? "border-border text-muted-foreground"
                  : `border-current ${plan.color}`
              }`}
            >
              {plan.current ? "当前方案" : "即将开放 →"}
            </button>
          </div>
        ))}
      </div>

      {/* 账单历史占位 */}
      <div className="card-glow rounded-lg bg-card/80 backdrop-blur-sm opacity-50">
        <div className="px-6 py-4 border-b border-border flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
          <span className="text-xs font-mono tracking-wider text-muted-foreground">
            BILLING HISTORY — UNAVAILABLE
          </span>
        </div>
        <div className="px-6 py-8 text-center">
          <p className="text-xs font-mono text-muted-foreground">
            — 暂无账单记录 —
          </p>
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
