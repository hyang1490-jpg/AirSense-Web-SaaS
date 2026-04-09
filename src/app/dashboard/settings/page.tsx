import Link from "next/link";

export default function SettingsPage() {
  const settingGroups = [
    {
      group: "账户",
      icon: "◆",
      items: [
        { label: "显示名称", value: "—", editable: false },
        { label: "邮箱地址", value: "operative@airsense.io", editable: false },
        { label: "密码", value: "••••••••", editable: false },
      ],
    },
    {
      group: "分析偏好",
      icon: "◈",
      items: [
        { label: "默认分析模式", value: "HARMONY", editable: false },
        { label: "语言输出", value: "中文 (简体)", editable: false },
        { label: "结果精简度", value: "标准", editable: false },
      ],
    },
    {
      group: "隐私 & 数据",
      icon: "⬡",
      items: [
        { label: "场景数据存储", value: "本地会话", editable: false },
        { label: "分析历史", value: "未启用", editable: false },
        { label: "导出个人数据", value: "—", editable: false },
      ],
    },
  ];

  return (
    <div className="p-6 lg:p-8 grid-bg min-h-screen">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">系统设置</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            SYSTEM CONFIG · USER PREFERENCES
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/50">
          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse-glow" />
          <span className="text-xs font-mono text-muted-foreground">
            CONFIG: READ-ONLY
          </span>
        </div>
      </div>

      {/* Coming Soon 提示 */}
      <div className="card-glow rounded-lg p-5 bg-cyber-cyan/5 border-cyber-cyan/20 mb-6 flex items-center gap-4">
        <div className="w-8 h-8 rounded-full border border-cyber-cyan/30 flex items-center justify-center shrink-0">
          <span className="text-cyber-cyan text-sm">⚙</span>
        </div>
        <div>
          <p className="text-sm font-mono text-cyber-cyan">设置模块开发中</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            账户编辑、分析偏好与隐私管理功能即将上线，当前为只读预览。
          </p>
        </div>
      </div>

      {/* 设置分组 */}
      <div className="space-y-4">
        {settingGroups.map((group) => (
          <div
            key={group.group}
            className="card-glow rounded-lg bg-card/80 backdrop-blur-sm overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-border flex items-center gap-2">
              <span className="text-muted-foreground text-sm">{group.icon}</span>
              <span className="text-xs font-mono tracking-wider text-muted-foreground">
                {group.group.toUpperCase()}
              </span>
            </div>
            <div className="divide-y divide-border">
              {group.items.map((item, i) => (
                <div
                  key={i}
                  className="px-6 py-4 flex items-center justify-between opacity-60"
                >
                  <span className="text-sm text-foreground">{item.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-muted-foreground">
                      {item.value}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      LOCKED
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 危险区 */}
      <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm mt-4 opacity-50 border-danger-red/10">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-danger-red" />
          <span className="text-xs font-mono tracking-wider text-danger-red">
            DANGER ZONE
          </span>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-mono text-foreground">注销账户</p>
            <p className="text-xs text-muted-foreground mt-0.5">永久删除所有数据，此操作不可逆</p>
          </div>
          <button
            disabled
            className="px-4 py-1.5 rounded-md border border-danger-red/30 text-danger-red text-xs font-mono tracking-wider disabled:opacity-40 disabled:cursor-not-allowed"
          >
            DELETE ACCOUNT
          </button>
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
