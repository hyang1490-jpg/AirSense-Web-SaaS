-- ============================================================
-- AirSense RAG — 向量知识库 Schema
-- 依赖：pgvector 扩展（Supabase 已内置，直接 enable 即可）
-- ============================================================

-- 启用 pgvector 扩展
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================
-- documents 表 — 向量知识库主表
-- ============================================================
CREATE TABLE IF NOT EXISTS public.documents (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  content     TEXT        NOT NULL,
  -- Gemini text-embedding-004 输出 768 维向量
  embedding   vector(768),
  -- 灵活元数据：来源类别、标题、语言、适用模式等
  metadata    JSONB       NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE  public.documents              IS 'RAG 向量知识库，存储心理学/职场知识片段';
COMMENT ON COLUMN public.documents.embedding    IS 'Gemini text-embedding-004 生成的 768 维向量';
COMMENT ON COLUMN public.documents.metadata     IS '{"source":"book","title":"...","lang":"zh","mode":"harmony|awakening|both"}';

-- IVFFlat 近似最近邻索引（余弦距离）
-- lists = 100 适合 10k 以内文档量；超过 1M 行建议改用 HNSW
CREATE INDEX IF NOT EXISTS idx_documents_embedding
  ON public.documents USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- 加速按元数据字段过滤
CREATE INDEX IF NOT EXISTS idx_documents_metadata
  ON public.documents USING gin (metadata);

-- ============================================================
-- RLS — 知识库对所有已登录用户只读
-- 写入由服务端脚本（service_role）负责，不对普通用户开放
-- ============================================================
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "documents_select_authenticated" ON public.documents
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================
-- match_documents — 向量相似度检索函数
--
-- 参数：
--   query_embedding  待检索向量（由调用方生成）
--   match_threshold  相似度下限，默认 0.70（余弦相似度 0~1）
--   match_count      最多返回条数，默认 3
--
-- 返回：id / content / metadata / similarity（降序）
-- ============================================================
CREATE OR REPLACE FUNCTION public.match_documents(
  query_embedding  vector(768),
  match_threshold  FLOAT   DEFAULT 0.70,
  match_count      INT     DEFAULT 3
)
RETURNS TABLE (
  id          UUID,
  content     TEXT,
  metadata    JSONB,
  similarity  FLOAT
)
LANGUAGE plpgsql
STABLE  -- 不修改数据，允许查询优化器缓存
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.content,
    d.metadata,
    -- pgvector <=> 是余弦距离（0=完全相同，2=完全相反）
    -- 转换为相似度：1 - 距离
    (1 - (d.embedding <=> query_embedding))::FLOAT AS similarity
  FROM public.documents d
  WHERE
    d.embedding IS NOT NULL
    AND (1 - (d.embedding <=> query_embedding)) > match_threshold
  ORDER BY d.embedding <=> query_embedding   -- 距离升序 = 相似度降序
  LIMIT match_count;
END;
$$;

COMMENT ON FUNCTION public.match_documents IS
  '余弦相似度向量检索。返回相似度高于 match_threshold 的前 match_count 条文档。';
