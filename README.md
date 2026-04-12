# AirSense — AI 职场心理博弈分析平台

> 面向在日华人与日本职场人士的智能职场冲突分析工具。输入一段职场场景，AI 从两个截然不同的维度输出深度分析报告。

---

## 核心设计理念：双模式分析引擎

AirSense 的核心创新是**双模式**设计——同一个职场场景，两种完全不同的世界观：

| 模式 | 定位 | 理论基础 | 输出 |
|------|------|----------|------|
| **和谐模式** (Harmony) | 高情商顾问 | 読み空気 · 本音と建前 · 面子管理 | 3 种应对话术模板 + EQ 评分 |
| **觉醒模式** (Awakening) | 冷酷人性分析机 | 博弈论 · 权力动态学 · 认知偏差 · 马基雅维利策略 | 六维心理雷达图 + 威胁评估（付费功能）|

---

## 截图

| 落地页 | 分析控制台（和谐模式） | 分析控制台（觉醒模式） |
|--------|----------------------|----------------------|
| ![landing](docs/screenshots/landing.png) | ![harmony](docs/screenshots/harmony.png) | ![awakening](docs/screenshots/awakening.png) |

---

## 技术架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         用户浏览器                                │
│              Next.js 16 App Router (React 19 RSC)               │
│         落地页 / 登录 / 分析控制台 / 历史报告 / 订阅管理            │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTPS
              ┌─────────────▼──────────────┐
              │      Vercel Edge Network    │
              │    (Server Actions / API)   │
              └──────┬──────────┬──────────┘
                     │          │
          ┌──────────▼──┐  ┌────▼───────────┐
          │  Supabase   │  │  Gemini API    │
          │─────────────│  │────────────────│
          │ Auth (JWT)  │  │ 2.5 Flash      │
          │ PostgreSQL  │  │ ↓ fallback     │
          │ RLS Policies│  │ 2.5 Flash Lite │
          └──────┬──────┘  └────────────────┘
                 │
          ┌──────▼──────┐
          │   Stripe    │
          │─────────────│
          │  Checkout   │
          │  Webhook    │
          └─────────────┘
```

### 数据流

```mermaid
sequenceDiagram
    actor User
    participant FE as Next.js Frontend
    participant API as /api/analyze
    participant Auth as Supabase Auth
    participant AI as Gemini 2.5 Flash

    User->>FE: 输入职场场景 + 选择模式
    FE->>API: POST /api/analyze { scene, mode }
    API->>Auth: getUser() — 验证 JWT
    Auth-->>API: user object
    API->>AI: System Prompt + 场景描述
    AI-->>API: 结构化 JSON 分析结果
    API-->>FE: { mode, timestamp, result }
    FE-->>User: 渲染分析报告 / 雷达图
```

---

## 技术栈

**前端**
- [Next.js 16](https://nextjs.org/) — App Router，全程 Server Components
- [React 19](https://react.dev/) — 并发特性支持
- [Tailwind CSS v4](https://tailwindcss.com/) — 赛博朋克暗色主题
- [shadcn/ui](https://ui.shadcn.com/) — Radix 原语组件库
- [Lucide React](https://lucide.dev/) — 图标

**AI**
- [Google Gemini 2.5 Flash](https://deepmind.google/technologies/gemini/) — 主模型，强制 JSON 输出
- Fallback 链：`gemini-2.5-flash` → `gemini-2.5-flash-lite`（自动降级应对配额限制）

**认证 & 数据库**
- [Supabase Auth](https://supabase.com/docs/guides/auth) — 邮箱密码认证，SSR Cookie 管理
- [Supabase PostgreSQL](https://supabase.com/docs/guides/database) — Row Level Security 全表覆盖
- 触发器自动同步 `auth.users` → `public.users`

**支付**
- [Stripe Checkout](https://stripe.com/docs/payments/checkout) — 托管支付页面
- Stripe Webhook — 服务端订阅状态同步，订阅写入权限限制在 `service_role`

**部署**
- [Vercel](https://vercel.com/) — 边缘部署，零配置 CI/CD

---

## 项目结构

```
airsense-web/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # 落地页（Hero + 产品介绍）
│   │   ├── layout.tsx                  # 根布局（字体、主题、全局样式）
│   │   ├── globals.css                 # 赛博朋克主题变量
│   │   ├── login/
│   │   │   └── page.tsx                # 登录 / 注册一体页
│   │   ├── dashboard/
│   │   │   ├── layout.tsx              # 侧边导航 + 顶栏布局
│   │   │   ├── page.tsx                # 核心分析控制台（双模式）
│   │   │   ├── analyze/page.tsx        # 高级分析（占位）
│   │   │   ├── reports/page.tsx        # 历史报告（占位）
│   │   │   ├── billing/page.tsx        # 订阅管理（占位）
│   │   │   └── settings/page.tsx       # 设置（占位）
│   │   └── api/
│   │       ├── analyze/route.ts        # POST — AI 分析核心端点
│   │       ├── checkout-sessions/      # POST — 创建 Stripe Checkout Session
│   │       └── webhook/stripe/         # POST — Stripe Webhook 处理器
│   ├── components/
│   │   └── ui/
│   │       └── radar-chart.tsx         # 觉醒模式六维雷达图组件
│   ├── lib/
│   │   ├── gemini.ts                   # Gemini 客户端 + fallback 调用链
│   │   ├── prompts.ts                  # 双模式 System Prompt（集中管理）
│   │   ├── stripe.ts                   # Stripe 客户端
│   │   └── supabase/
│   │       ├── client.ts               # 浏览器端 Supabase 客户端
│   │       ├── server.ts               # 服务端 Supabase 客户端（SSR Cookie）
│   │       └── middleware.ts           # 中间件专用客户端
│   └── middleware.ts                   # 路由守卫（保护 /dashboard/*）
├── supabase/
│   └── schema.sql                      # 完整 DB Schema（含 RLS + 触发器）
└── .env.local.example                  # 环境变量模板
```

---

## 本地运行

### 前置条件

- Node.js 18+
- 一个 Supabase 项目
- 一个 Google AI Studio API Key（Gemini）
- 一个 Stripe 账户（可选，仅付费功能需要）

### 1. 克隆仓库

```bash
git clone https://github.com/hyang1490-jpg/airsense-web.git
cd airsense-web
npm install
```

### 2. 配置环境变量

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Google Gemini
GEMINI_API_KEY=your-gemini-api-key

# Stripe（可选）
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 3. 初始化数据库

在 Supabase Dashboard → SQL Editor 中执行 `supabase/schema.sql` 的全部内容。

Schema 包含：
- `public.users` 扩展表（关联 `auth.users`）
- `public.subscriptions` 订阅表（Stripe 状态同步）
- 完整 RLS 策略
- `updated_at` 自动更新触发器
- 新用户注册自动创建 profile 触发器

### 4. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

---

## 付费功能设计

```
Free  — 和谐模式无限次使用
Pro   — 觉醒模式（六维雷达 + 博弈论分析）
```

订阅状态由 Stripe Webhook 写入 `public.subscriptions`，服务端在 `/api/analyze` 内鉴权，**API Key 不暴露到前端**。

---

## 路线图

- [x] Gemini 双模式分析引擎
- [x] Supabase 认证 + RLS
- [x] Stripe 支付集成（Checkout + Webhook）
- [x] 觉醒模式六维雷达图可视化
- [ ] 侧边栏接入真实用户数据（替换硬编码）
- [x] 分析历史持久化（`analysis_history` 表）
- [ ] 付费墙服务端化（mode 鉴权推向生产）
- [x] 完善 README 截图

---

## License

MIT
