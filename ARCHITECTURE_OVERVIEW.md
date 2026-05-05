# AirSense 项目架构总结

> 生成时间：2026-05-05
> 项目定位：面向在日华人 / 日本职场人士的 AI 职场冲突分析 SaaS（双模式）

---

## 1. 文件树（深度 3 层）

> 已忽略：`node_modules` / `.next` / `.git` / `dist` / `build`

```
AirSense_Web_SaaS/
├── .claude/
├── .env.example
├── .env.local
├── .gitignore
├── CLAUDE.md
├── README.md
├── components.json
├── docs/
│   └── screenshots/
│       ├── .gitkeep
│       ├── awakening.png
│       ├── harmony.png
│       ├── landing.png
│       └── reports.png
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── scripts/
│   ├── seed-rag.ts
│   └── test-rag.ts
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/
│   │   │   ├── checkout-sessions/
│   │   │   └── webhook/
│   │   ├── auth/
│   │   │   └── callback/
│   │   ├── dashboard/
│   │   │   ├── analyze/
│   │   │   ├── billing/
│   │   │   ├── reports/
│   │   │   ├── settings/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── ui/
│   │       ├── button.tsx
│   │       └── radar-chart.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── middleware.ts
│   │   │   └── server.ts
│   │   ├── gemini.ts
│   │   ├── prompts.ts
│   │   ├── rag.ts
│   │   ├── stripe.ts
│   │   └── utils.ts
│   └── proxy.ts
├── supabase/
│   ├── analysis_history.sql
│   ├── rag_schema.sql
│   └── schema.sql
├── tsconfig.json
├── tsconfig.scripts.json
└── vercel.json
```

---

## 2. package.json 完整内容

```json
{
  "name": "airsense-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@base-ui/react": "^1.3.0",
    "@google/generative-ai": "^0.24.1",
    "@supabase/ssr": "^0.9.0",
    "@supabase/supabase-js": "^2.99.2",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.577.0",
    "next": "16.1.7",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "shadcn": "^4.0.8",
    "stripe": "^20.4.1",
    "tailwind-merge": "^3.5.0",
    "tw-animate-css": "^1.4.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.1.7",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

---

## 3. 技术栈总结

| 层级 | 选型 | 备注 |
|------|------|------|
| 框架 | **Next.js 16** App Router + **React 19** | TypeScript 5 |
| UI 组件库 | **shadcn/ui** + **@base-ui/react** + **lucide-react** | 仅引入 button、radar-chart 两个组件 |
| 样式 | **Tailwind CSS v4**（`@tailwindcss/postcss`）+ **tw-animate-css** | 赛博朋克自定义主题（暗色/mono/品牌色） |
| 工具类 | `clsx` + `tailwind-merge` + `class-variance-authority` | `cn()` 助手在 `src/lib/utils.ts` |
| LLM Provider | **Google Gemini**（`@google/generative-ai`） | 主：`gemini-2.5-flash`；fallback：`gemini-2.5-flash-lite`；嵌入：`gemini-embedding-001`（3072 维） |
| 认证 | **Supabase Auth**（`@supabase/ssr` + `@supabase/supabase-js`） | 邮箱密码 + OAuth callback 路由 |
| 数据库 | **Supabase PostgreSQL** | 启用 RLS；启用 `pgvector` 扩展 |
| 向量检索 | pgvector（cosine `<=>`）+ 自定义 RPC `match_documents` | 3072 维，全表扫描（数据量小） |
| 支付 | **Stripe**（Node SDK `stripe@20.4.1`，API `2026-02-25.clover`） | Checkout Session + Webhook |
| 部署 | **Vercel**（含 `vercel.json`） | 服务端 Route Handlers + Edge Middleware（proxy） |
| Lint | ESLint 9 + `eslint-config-next` | — |

---

## 4. src 目录结构详解

```
src/
├── app/                # Next.js App Router 入口
│   ├── api/            # 服务端 Route Handlers（POST/GET 接口）
│   │   ├── analyze/             # 双模式 AI 分析端点
│   │   ├── checkout-sessions/   # 创建 Stripe Checkout Session
│   │   └── webhook/stripe/      # 接收 Stripe 订阅生命周期事件
│   ├── auth/callback/  # Supabase Auth 邮箱确认 / OAuth code 交换 session
│   ├── dashboard/      # 登录后的产品控制台（受 proxy 中间件保护）
│   │   ├── analyze/    # 高级分析（占位）
│   │   ├── billing/    # 订阅管理（占位）
│   │   ├── reports/    # 历史报告（已接 analysis_history 真实数据）
│   │   ├── settings/   # 设置（占位）
│   │   ├── layout.tsx  # 侧边导航布局
│   │   └── page.tsx    # 核心分析控制台（双模式 UI）
│   ├── login/          # 登录 / 注册（邮箱密码）
│   ├── globals.css     # Tailwind v4 入口 + 赛博朋克主题变量
│   ├── layout.tsx      # 根布局
│   └── page.tsx        # 落地页（Hero + 双模式介绍）
├── components/ui/      # 复用 UI 组件
│   ├── button.tsx      # shadcn 风格 Button
│   └── radar-chart.tsx # 觉醒模式六维雷达图（自实现，无图表库）
├── lib/                # 业务工具与第三方 SDK 封装
│   ├── supabase/       # 三端 Supabase 客户端
│   │   ├── client.ts       # 浏览器端（Browser Client）
│   │   ├── server.ts       # 服务端（Server Components / Route Handlers）
│   │   └── middleware.ts   # Edge 中间件中刷新 session + 路由保护
│   ├── gemini.ts       # Gemini SDK 懒初始化 + 模型 fallback
│   ├── prompts.ts      # 双模式 System Prompt + 用户消息模板
│   ├── rag.ts          # Embedding 生成 + pgvector 检索 + Context 构建
│   ├── stripe.ts       # Stripe SDK 懒初始化（含 Proxy 兼容层）
│   └── utils.ts        # cn() class-name 合并助手
└── proxy.ts            # Next.js 中间件入口（命名为 proxy 而非 middleware）
```

---

## 5. 核心源文件列表

### 主页面（Pages）
| 路径 | 作用 |
|------|------|
| `src/app/page.tsx` | 落地页（Hero / 双模式介绍 / CTA） |
| `src/app/login/page.tsx` | 登录 + 注册（Tab 切换） |
| `src/app/dashboard/page.tsx` | **核心分析控制台**：粘贴场景 → 选模式 → 调 `/api/analyze` → 渲染结果（含雷达图） |
| `src/app/dashboard/layout.tsx` | 侧边栏导航布局 |
| `src/app/dashboard/reports/page.tsx` | 历史报告列表（接 `analysis_history` 表） |
| `src/app/dashboard/reports/ReportList.tsx` | 历史列表客户端组件（展开 / 切换模式视图） |
| `src/app/dashboard/analyze/page.tsx` | 高级分析（占位） |
| `src/app/dashboard/billing/page.tsx` | 订阅管理 / Stripe 跳转入口（占位） |
| `src/app/dashboard/settings/page.tsx` | 设置（占位） |

### 主要 Components
| 路径 | 作用 |
|------|------|
| `src/components/ui/button.tsx` | 通用按钮（CVA 变体） |
| `src/components/ui/radar-chart.tsx` | 觉醒模式六维雷达图（SVG 自绘，无外部图表库） |

### API Routes
| 路径 | 方法 | 作用 |
|------|------|------|
| `src/app/api/analyze/route.ts` | POST | 双模式 AI 分析入口（含 RAG + 历史写入） |
| `src/app/api/checkout-sessions/route.ts` | POST | 创建 Stripe Checkout Session |
| `src/app/api/webhook/stripe/route.ts` | POST | Stripe Webhook（订阅生命周期同步） |
| `src/app/auth/callback/route.ts` | GET | Supabase Auth code → session 交换 |

### lib utilities
| 路径 | 作用 |
|------|------|
| `src/lib/gemini.ts` | `getGenAI()` / `getGeminiModel()` / `callGeminiWithFallback()` —— 模型链 fallback |
| `src/lib/prompts.ts` | `HARMONY_SYSTEM_PROMPT` / `AWAKENING_SYSTEM_PROMPT` / `buildUserPrompt()` |
| `src/lib/rag.ts` | `generateEmbedding()` / `retrieveRelevantDocs()` / `buildRagContext()` |
| `src/lib/stripe.ts` | `getStripe()` + `stripe` Proxy 懒初始化 |
| `src/lib/utils.ts` | `cn()` 合并 className |
| `src/lib/supabase/client.ts` | 浏览器端 Supabase Client |
| `src/lib/supabase/server.ts` | 服务端 Supabase Client（同步 cookie） |
| `src/lib/supabase/middleware.ts` | Edge 中间件刷新 session + 拦截未登录 `/dashboard` |
| `src/proxy.ts` | Next.js 中间件入口（matcher 排除静态资源） |

### Scripts
| 路径 | 作用 |
|------|------|
| `scripts/seed-rag.ts` | 把心理学/职场知识批量向量化并写入 `documents` 表 |
| `scripts/test-rag.ts` | 不经 HTTP，直接打通 Embedding + `match_documents` RPC 验证 RAG 链路 |

---

## 6. Harmony / Awakening 双模式实现位置与数据流

### 模式定义
- **Harmony（和谐模式）**：日式高情商话术建议，输出 3 种风格（委婉/中立/主动），含 `air_reading`、`face_management`、`eq_score`。
- **Awakening（觉醒模式）**：六维心理博弈雷达分析（权力动态 / 利益博弈 / 认知偏差 / 情绪控制 / 威胁评估 / 策略深度），输出 `radar_data` + `threat_level` + 决策方案，是付费定位功能。

### 关键文件
| 关注点 | 位置 |
|--------|------|
| System Prompt 定义 | `src/lib/prompts.ts`：`HARMONY_SYSTEM_PROMPT`、`AWAKENING_SYSTEM_PROMPT`、`buildUserPrompt(scene, mode)` |
| 服务端调度 | `src/app/api/analyze/route.ts` |
| 前端入口（输入 + 渲染） | `src/app/dashboard/page.tsx` |
| 觉醒雷达图组件 | `src/components/ui/radar-chart.tsx` |
| 历史回放视图 | `src/app/dashboard/reports/ReportList.tsx` |
| 历史持久化 | Supabase 表 `public.analysis_history`（`mode` 字段区分） |

### 数据流（端到端）

```
[用户在 dashboard/page.tsx 粘贴场景，选择 mode]
            │
            ▼
POST /api/analyze   { scene, mode }
            │
            ▼
src/app/api/analyze/route.ts
  1. supabase.auth.getUser() 鉴权（未登录 → 401）
  2. 校验 scene、mode ∈ {harmony, awakening}
  3. 选取 baseSystemPrompt（HARMONY_* | AWAKENING_*）
  4. retrieveRelevantDocs(scene)  ── lib/rag.ts
        ├─ generateEmbedding(scene) ──→ Gemini text-embedding-001（3072 维）
        └─ supabase.rpc("match_documents", ...) ──→ pgvector 余弦检索
  5. buildRagContext(docs)  → 拼到 systemPrompt 末尾
  6. buildUserPrompt(scene, mode)
  7. callGeminiWithFallback(systemPrompt, userMessage)  ── lib/gemini.ts
        模型链：gemini-2.5-flash → gemini-2.5-flash-lite
        responseMimeType=application/json, T=0.7, maxTokens=4096
  8. 清洗（strip ```json 代码块）→ JSON.parse
  9. 异步 INSERT 到 analysis_history（不阻塞响应）
 10. 返回 { mode, timestamp, result }
            │
            ▼
[dashboard/page.tsx 根据 mode 走两套渲染分支]
  - harmony: scene_analysis / strategies[] / face_management / eq_score
  - awakening: <RadarChart radar_data /> + threat_level + decisions[]
```

---

## 7. supabase/ 文件夹 Schema 结构

> 项目未使用 Supabase CLI 的 `migrations/` 目录，而是把 SQL 直接维护成可在 Supabase SQL Editor 中执行的脚本（注释里标注 ✓ 已执行）。

### `supabase/schema.sql` —— 业务主表

- 启用 `auth.users` 关联的扩展表 `public.users`
  - 字段：`id` / `email` / `display_name` / `avatar_url` / `stripe_customer_id` / `created_at` / `updated_at` / `is_deleted`
  - 索引：`idx_users_stripe_customer_id`
- 订阅表 `public.subscriptions`
  - 字段：`user_id` / `stripe_subscription_id` / `plan_type ∈ {free,pro,flagship}` / `plan_status ∈ {active,inactive,trialing,past_due,canceled,unpaid}` / 周期起止 / 删除标志
  - 索引：`idx_subscriptions_user_id`、`idx_subscriptions_stripe_sub_id`
- RLS 策略：用户只能读写自己的 row，订阅写入交给 Webhook（service_role）
- 触发器：
  - `handle_updated_at()` —— 自动维护 `updated_at`
  - `handle_new_user()` —— `auth.users` 注册时自动建 `public.users` 画像

### `supabase/analysis_history.sql` —— 分析历史

- 表 `public.analysis_history`：`id`/`user_id`/`scene`/`mode`(check)/`result JSONB`/`rag_hits`/`created_at`
- 索引：单列 `user_id`、`created_at DESC`，复合 `(user_id, created_at DESC)`
- RLS：select / insert / delete 仅本人；**不开放 UPDATE**（历史不可篡改）

### `supabase/rag_schema.sql` —— RAG 向量库

- `CREATE EXTENSION IF NOT EXISTS vector`
- 表 `public.documents`：`content TEXT` + `embedding vector(3072)` + `metadata JSONB`
- 索引：`metadata` GIN；3072 维超过免费版 IVFFlat/HNSW 上限，故 embedding 列不建索引
- RLS：所有已登录用户只读，写入由 service_role 脚本（`scripts/seed-rag.ts`）完成
- RPC `match_documents(query_embedding, match_threshold=0.70, match_count=3)` —— 用 `<=>` 余弦距离换算相似度，按距离升序返回前 N 条

---

## 8. 现有 API endpoints 一览

| 路径 | 方法 | 鉴权 | 功能 |
|------|------|------|------|
| `/api/analyze` | POST | Supabase session（`auth.getUser()`） | 双模式 AI 分析。请求体 `{ scene, mode }`；响应 `{ mode, timestamp, result }`；含 RAG 注入 + 模型 fallback + `analysis_history` 异步写入；429 / quota 错误降级提示 |
| `/api/checkout-sessions` | POST | Supabase session | 创建 Stripe Checkout Session。请求体 `{ plan: "pro" \| "flagship" }`；查/建 Stripe Customer 并回写 `users.stripe_customer_id`；返回 `{ url }` |
| `/api/webhook/stripe` | POST | Stripe 签名（`stripe-signature` + `STRIPE_WEBHOOK_SECRET`） | Webhook：`checkout.session.completed` / `customer.subscription.updated` / `customer.subscription.deleted` → upsert/update `public.subscriptions`；用 `SUPABASE_SERVICE_ROLE_KEY` 绕过 RLS |
| `/auth/callback` | GET | — | Supabase Auth code → session 交换；成功跳 `next` 参数（默认 `/dashboard`），失败跳 `/login?error=auth_callback_failed` |

> 此外，`src/proxy.ts` 全局中间件会刷新 Supabase session，并把未登录访问 `/dashboard*` 的请求重定向到 `/login`。

---

## 9. LLM 调用封装方式

### 模型选型
- 主模型：`gemini-2.5-flash`
- 降级模型：`gemini-2.5-flash-lite`
- 嵌入模型：`gemini-embedding-001`（3072 维，与 `documents.embedding vector(3072)` 对齐）

### 客户端封装（`src/lib/gemini.ts`）
- `getGenAI()` —— 懒初始化 `GoogleGenerativeAI` 单例（避免构建时缺 `GEMINI_API_KEY` 报错）
- `getGeminiModel(systemInstruction, modelName?)` —— 默认 `responseMimeType: "application/json"`、`temperature: 0.7`、`maxOutputTokens: 4096`
- `callGeminiWithFallback(systemInstruction, userMessage)`
  - 按 `MODEL_CHAIN = ["gemini-2.5-flash", "gemini-2.5-flash-lite"]` 顺序调用
  - 仅对 `404 / not found / 429 / resource exhausted / quota` 这类可重试错误降级
  - 其他错误直接抛出
  - 成功后返回 `result.response.text()` 原文

### Prompt 管理（`src/lib/prompts.ts`）
- 把 system prompt 与业务代码物理隔离，集中导出
- 双模式各一个长 system prompt：
  - **Harmony** 围绕「読み空気 / 本音建前 / 面子管理 / 三种话术」，要求严格 JSON：`scene_analysis`、`air_reading`、`strategies[]`、`nonverbal_cues`、`face_management`、`advice`、`eq_score`
  - **Awakening** 围绕「权力动态 / 社会交换 / 认知偏差 / 情绪控制 / 威胁评估 / 策略深度」六维，要求 JSON：`analysis`、`cognitive_biases[]`、`power_map`、`exchange_analysis`、`threat_level`、`decisions[]`、`risk_probability`、`radar_data{}`
- `buildUserPrompt(scene, mode)` 把场景包进 `--- ... ---` 分隔符 + 中文指令

### 是否 stream？
**否**。当前完全使用 `model.generateContent()` 的非流式接口，一次性返回 JSON 字符串，再做 `strip code-block` 清洗后 `JSON.parse`。

### 是否 RAG？
**是**。封装在 `src/lib/rag.ts`：
- `generateEmbedding(text)` —— Gemini `embedContent` 取 768/3072 维向量
- `retrieveRelevantDocs(query, count=3, threshold=0.70)` —— 调用 Supabase RPC `match_documents`；任何异常静默降级返回 `[]`，**不阻塞主流程**
- `buildRagContext(docs)` —— 把命中片段格式化成「# 知识库参考（RAG 检索结果）」段落，追加到 system prompt 尾部
- 触发位置：`/api/analyze` 中先于 `callGeminiWithFallback` 调用

### 鉴权与服务端约束
- 所有 LLM 调用在服务端 Route Handler 中执行，前端永远拿不到 `GEMINI_API_KEY`
- `/api/analyze` 强制 `dynamic = "force-dynamic"`，并在入口处用 `supabase.auth.getUser()` 鉴权

---

## 10. .env.example（脱敏 key 名清单）

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# Stripe
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_STRIPE_PRO_PRICE_ID
NEXT_PUBLIC_STRIPE_FLAGSHIP_PRICE_ID

# Gemini AI
GEMINI_API_KEY

# App
NEXT_PUBLIC_SITE_URL
```

---

## 11. CLAUDE.md 完整内容

```markdown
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
​```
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
​```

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
```

> 注：以上块内 ` ​``` ` 中含零宽字符以避免与外层围栏冲突；阅读时请按普通三反引号理解。

---

_End of ARCHITECTURE_OVERVIEW.md_
