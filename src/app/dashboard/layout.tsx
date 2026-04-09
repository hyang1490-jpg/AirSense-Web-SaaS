import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard | AirSense",
  description: "AirSense 决策避险系统控制面板",
};

const PLAN_LABEL: Record<string, string> = {
  free: "FREE TIER",
  pro: "PRO",
  flagship: "FLAGSHIP",
};

const PLAN_COLOR: Record<string, string> = {
  free: "text-muted-foreground",
  pro: "text-cyber-cyan",
  flagship: "text-danger-red",
};

/**
 * Dashboard 专用布局 — 左侧导航栏 + 右侧内容区
 */
export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 并行获取用户信息和订阅状态，任意失败都 fallback 到默认值
  let email = "—";
  let planType = "free";

  try {
    const supabase = await createClient();
    const [{ data: authData }, { data: subData }] = await Promise.all([
      supabase.auth.getUser(),
      supabase
        .from("subscriptions")
        .select("plan_type, plan_status")
        .eq("plan_status", "active")
        .maybeSingle(),
    ]);

    if (authData.user?.email) {
      email = authData.user.email;
    }
    if (subData?.plan_type) {
      planType = subData.plan_type;
    }
  } catch {
    // 静默 fallback，不让布局崩掉
  }

  const avatarChar = email !== "—" ? email[0].toUpperCase() : "U";
  const planLabel = PLAN_LABEL[planType] ?? "FREE TIER";
  const planColor = PLAN_COLOR[planType] ?? "text-muted-foreground";

  const navItems = [
    { icon: "◆", label: "总览", href: "/dashboard", id: "nav-overview" },
    { icon: "◈", label: "分析引擎", href: "/dashboard/analyze", id: "nav-analyze" },
    { icon: "◇", label: "历史报告", href: "/dashboard/reports", id: "nav-reports" },
    { icon: "⬡", label: "订阅管理", href: "/dashboard/billing", id: "nav-billing" },
    { icon: "⚙", label: "系统设置", href: "/dashboard/settings", id: "nav-settings" },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      {/* 左侧导航栏 */}
      <aside className="w-64 shrink-0 border-r border-border bg-sidebar flex flex-col">
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5 border-b border-sidebar-border">
          <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse-glow" />
          <span className="text-sm font-bold tracking-widest font-mono text-sidebar-foreground">
            AIRSENSE
          </span>
          <span className="ml-auto text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded border border-border">
            v0.1
          </span>
        </div>

        {/* 导航项 */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              id={item.id}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors group"
            >
              <span className="text-muted-foreground group-hover:text-cyber-cyan transition-colors">
                {item.icon}
              </span>
              <span className="font-mono tracking-wide">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* 底部用户区 */}
        <div className="px-4 py-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-mono text-muted-foreground">
              {avatarChar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-mono text-sidebar-foreground truncate" title={email}>
                {email}
              </p>
              <p className={`text-[10px] font-mono ${planColor}`}>
                {planLabel}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* 右侧内容区 */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
