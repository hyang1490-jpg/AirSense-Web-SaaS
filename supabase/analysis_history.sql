-- ============================================================
-- AirSense — analysis_history 表
-- 执行环境：Supabase SQL Editor（需 service_role 权限）
-- ============================================================

-- ── 1. 建表 ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.analysis_history (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scene       TEXT        NOT NULL,
  mode        TEXT        NOT NULL CHECK (mode IN ('harmony', 'awakening')),
  result      JSONB       NOT NULL,
  rag_hits    INT         NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  public.analysis_history             IS '用户分析历史记录，每次调用 /api/analyze 成功后写入一条';
COMMENT ON COLUMN public.analysis_history.scene      IS '用户输入的职场场景原文';
COMMENT ON COLUMN public.analysis_history.mode       IS '分析模式：harmony | awakening';
COMMENT ON COLUMN public.analysis_history.result     IS 'Gemini 返回的结构化 JSON，原样存储';
COMMENT ON COLUMN public.analysis_history.rag_hits   IS 'RAG 检索命中的文档条数（0 表示未命中）';

-- ── 2. 索引 ──────────────────────────────────────────────────
-- 按用户查询历史（最常见访问模式）
CREATE INDEX IF NOT EXISTS idx_analysis_history_user_id
  ON public.analysis_history(user_id);

-- 按时间降序排列（列表页默认排序）
CREATE INDEX IF NOT EXISTS idx_analysis_history_created_at
  ON public.analysis_history(created_at DESC);

-- 用户 + 时间复合索引（列表查询主路径）
CREATE INDEX IF NOT EXISTS idx_analysis_history_user_created
  ON public.analysis_history(user_id, created_at DESC);

-- ── 3. 启用 RLS ───────────────────────────────────────────────
ALTER TABLE public.analysis_history ENABLE ROW LEVEL SECURITY;

-- ── 4. RLS 策略：用户只能读写自己的记录 ───────────────────────
-- 查询：只能看到自己的历史
CREATE POLICY "analysis_history_select_own"
  ON public.analysis_history
  FOR SELECT
  USING (auth.uid() = user_id);

-- 写入：只能以自己的 uid 插入
CREATE POLICY "analysis_history_insert_own"
  ON public.analysis_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 删除：只能删除自己的记录（将来用于"清空历史"功能）
CREATE POLICY "analysis_history_delete_own"
  ON public.analysis_history
  FOR DELETE
  USING (auth.uid() = user_id);

-- NOTE: 不开放 UPDATE — 历史记录应不可篡改
