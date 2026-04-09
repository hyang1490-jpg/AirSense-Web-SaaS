import Link from "next/link";

/**
 * Landing Page — 冷峻极简英雄区
 * 核心文案突出双模态：Harmony 和谐模式 / Awakening 觉醒模式
 */
export default function LandingPage() {
  return (
    <div className="relative min-h-screen grid-bg overflow-hidden">
      {/* 顶部导航 */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 backdrop-blur-md bg-background/60 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse-glow" />
          <span className="text-lg font-bold tracking-widest font-mono text-foreground">
            AIRSENSE
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/login"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            登录
          </Link>
          <Link
            href="/login"
            className="text-sm px-4 py-2 rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            开始使用
          </Link>
        </div>
      </nav>

      {/* 英雄区 */}
      <main className="flex flex-col items-center justify-center min-h-screen px-6 pt-20">
        {/* 状态指示 */}
        <div className="flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full border border-border bg-card/50 backdrop-blur-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse-glow" />
          <span className="text-xs font-mono text-muted-foreground tracking-wider">
            SYSTEM ONLINE · v0.1.0-alpha
          </span>
        </div>

        {/* 主标题 */}
        <h1 className="text-5xl md:text-7xl font-bold text-center tracking-tight leading-tight max-w-4xl">
          <span className="glow-cyan">决策避险</span>
          <br />
          <span className="text-muted-foreground">系统</span>
        </h1>

        <p className="mt-6 text-lg md:text-xl text-muted-foreground text-center max-w-2xl leading-relaxed">
          面向高阶职场精英的双模态心理画像与策略引擎。
          <br />
          洞察人性暗流，掌控博弈节奏。
        </p>

        {/* 双模态卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 max-w-3xl w-full">
          {/* Harmony 和谐模式 */}
          <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm group cursor-pointer">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 rounded-full bg-cyber-green animate-pulse-glow" />
              <span className="text-sm font-mono tracking-wider text-cyber-green">
                HARMONY MODE
              </span>
            </div>
            <h2 className="text-xl font-semibold mb-2 glow-green">🟢 和谐模式</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              高情商社交应对策略。圆滑周全，在日式职场与复杂社交场景中生存、博弈、制胜。
            </p>
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                <span>EQ_ENGINE</span>
                <span className="text-cyber-green">■■■■■■■■░░</span>
                <span>80%</span>
              </div>
            </div>
          </div>

          {/* Awakening 觉醒模式 */}
          <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm group cursor-pointer">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-3 h-3 rounded-full bg-danger-red animate-pulse-glow" />
              <span className="text-sm font-mono tracking-wider text-danger-red">
                AWAKENING MODE
              </span>
            </div>
            <h2 className="text-xl font-semibold mb-2 glow-red">🔴 觉醒模式</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              冷酷客观的人性分析引擎。深度心理画像、防御规避策略，在危机冲突中精准决策。
            </p>
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                <span>THREAT_LV</span>
                <span className="text-danger-red">■■■■■■■■■░</span>
                <span>90%</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 mt-12">
          <Link
            href="/login"
            className="px-8 py-3 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity text-center"
          >
            启动系统 →
          </Link>
          <Link
            href="#features"
            className="px-8 py-3 rounded-md border border-border text-foreground font-medium hover:bg-card transition-colors text-center"
          >
            了解更多
          </Link>
        </div>

        {/* 底部终端状态栏 */}
        <div className="fixed bottom-0 left-0 right-0 px-6 py-2 border-t border-border bg-background/80 backdrop-blur-sm">
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <span className="text-xs font-mono text-muted-foreground">
              AirSense v0.1.0 · Maverick Engine
            </span>
            <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-green" />
                LOCAL_LLM: READY
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan" />
                CIPHER: AES-256
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
