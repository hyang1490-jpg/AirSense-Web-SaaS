# AirSense — 职场心理分析 SaaS

## 项目定位
面向在日华人/日本职场人士的AI职场冲突分析工具。用户输入职场场景，AI输出双模式分析结果。

## 双模式设计
- **和谐模式 (Harmony)**：日式高情商话术建议，输出得体的回应方式
- **觉醒模式 (Awakening)**：六维心理博弈雷达分析，揭示场景背后的权力结构和心理动态（付费功能）

## 技术栈
- 框架：Next.js 16 App Router + React 19
- 样式：Tailwind v4 + shadcn/ui + 赛博朋克自定义主题
- AI：Google Gemini 2.5 Flash（fallback: Flash Lite）
- 认证：Supabase Auth（邮箱密码）
- 数据库：Supabase PostgreSQL + RLS
- 支付：Stripe Checkout + Webhook
- 部署：Vercel

## 项目结构
```
src/
├── app/
│   ├── page.tsx              # 落地页
│   ├── login/page.tsx        # 登录/注册
│   ├── dashboard/
│   │   ├── page.tsx          # 核心分析控制台
│   │   ├── layout.tsx        # 侧边导航布局
│   │   ├── analyze/page.tsx  # 高级分析（占位）
│   │   ├── reports/page.tsx  # 历史报告（已接真实数据）
│   │   ├── billing/page.tsx  # 订阅管理（占位）
│   │   └── settings/page.tsx # 设置（占位）
│   └── api/
│       ├── analyze/route.ts      # AI分析接口（含历史写入）
│       ├── checkout-sessions/    # Stripe支付
│       └── webhook/stripe/       # Stripe Webhook
├── lib/
│   ├── gemini.ts         # Gemini客户端 + fallback
│   ├── prompts.ts        # 双模式System Prompt
│   ├── stripe.ts         # Stripe客户端
│   └── supabase/         # 三端Supabase客户端
supabase/
└── analysis_history.sql  # 建表 + RLS + 索引（已执行）
```

## 当前状态
MVP展示品阶段，用于教授评审和求职面试portfolio展示。

## 待办优先级
1. 侧边栏接Supabase真实用户数据（替换硬编码邮箱和订阅等级）
2. Gemini返回JSON容错清洗（strip markdown代码块）
3. 完善README（架构图、截图、部署说明）
4. ~~分析历史持久化（新建analysis_history表）~~ ✓ DONE — analysis_history 表已建，API 异步写入，reports 页展示真实数据
5. 付费墙服务端化（推向市场时再做）

## 开发约定
- 中文注释，代码变量名英文
- 保持赛博朋克视觉风格一致（暗色系、mono字体、品牌色）
- 所有AI分析必须经过服务端认证，不暴露API key到前端
