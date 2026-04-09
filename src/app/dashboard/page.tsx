"use client";

import { useState } from "react";
import RadarChart from "@/components/ui/radar-chart";

/* ============================================================
   类型定义
   ============================================================ */

interface HarmonyStrategy {
  style: string;
  description: string;
  sample_response: string;
  risk_level: string;
  relationship_benefit: string;
}

interface HarmonyResult {
  scene_analysis: string;
  air_reading: string;
  strategies: HarmonyStrategy[];
  nonverbal_cues: string;
  face_management: string;
  advice: string;
  eq_score: number;
}

interface CognitiveBias {
  bias_name: string;
  target: string;
  impact: string;
  severity: string;
}

interface AwakeningResult {
  analysis: string;
  cognitive_biases: CognitiveBias[];
  power_map: string;
  exchange_analysis: string;
  threat_level: number;
  decisions: string[];
  risk_probability: string;
  radar_data: Record<string, number>;
}

type AnalyzeMode = "harmony" | "awakening";

interface AnalyzeResponse {
  mode: AnalyzeMode;
  timestamp: string;
  result: HarmonyResult | AwakeningResult;
}

/* ============================================================
   主组件
   ============================================================ */

/**
 * Dashboard 主页 — 分析引擎控制台
 * 包含：场景输入 + 模式切换 + 分析结果 + 雷达图实时绑定
 */
export default function DashboardPage() {
  const [scene, setScene] = useState("");
  const [mode, setMode] = useState<AnalyzeMode>("harmony");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [harmonyResult, setHarmonyResult] = useState<HarmonyResult | null>(null);
  const [awakeningResult, setAwakeningResult] = useState<AwakeningResult | null>(null);
  const [radarData, setRadarData] = useState<Record<string, number> | undefined>(undefined);

  // NOTE: 简化版订阅检查 — 后续接入 Supabase 查询
  // 当前默认为 free 用户，觉醒模式完整输出被遮罩
  const [isPro] = useState(false);

  /**
   * 执行分析
   */
  const handleAnalyze = async () => {
    if (!scene.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scene, mode }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `分析失败 (${res.status})`);
      }

      const data: AnalyzeResponse = await res.json();

      if (data.mode === "harmony") {
        const result = data.result as HarmonyResult;
        setHarmonyResult(result);
        // 和谐模式没有 radar_data，清空雷达
        setRadarData(undefined);
      } else {
        const result = data.result as AwakeningResult;
        setAwakeningResult(result);
        // 觉醒模式：实时更新雷达图
        if (result.radar_data) {
          setRadarData(result.radar_data);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "分析请求失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 grid-bg min-h-screen">
      {/* 顶部状态栏 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">分析引擎</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">
            ANALYSIS ENGINE · DUAL MODE
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-card/50">
          <div className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-pulse-glow" />
          <span className="text-xs font-mono text-muted-foreground">
            GEMINI 2.0 FLASH · ONLINE
          </span>
        </div>
      </div>

      {/* 上半区：输入 + 雷达图 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* 场景输入区 (2/3 宽度) */}
        <div className="lg:col-span-2 card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-cyber-cyan" />
            <span className="text-sm font-mono tracking-wider text-muted-foreground">
              SCENE INPUT
            </span>
          </div>

          {/* 场景文本输入 */}
          <textarea
            id="scene-input"
            value={scene}
            onChange={(e) => setScene(e.target.value)}
            placeholder="粘贴你的职场/社交场景描述...&#10;&#10;例：上司在会议上当众质疑了我的方案，但私下又微信告诉我'你做得不错'。其他同事似乎在观望站队..."
            className="w-full h-40 px-4 py-3 rounded-md bg-background border border-border text-foreground text-sm font-mono placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary resize-none transition-shadow"
          />

          {/* 模式切换 + 分析按钮 */}
          <div className="flex items-center gap-4 mt-4">
            {/* 模式切换 */}
            <div className="flex rounded-md border border-border overflow-hidden">
              <button
                id="mode-harmony"
                onClick={() => setMode("harmony")}
                className={`px-4 py-2 text-xs font-mono tracking-wider transition-colors ${
                  mode === "harmony"
                    ? "bg-cyber-green/20 text-cyber-green border-r border-border"
                    : "text-muted-foreground hover:text-foreground border-r border-border"
                }`}
              >
                🟢 HARMONY
              </button>
              <button
                id="mode-awakening"
                onClick={() => setMode("awakening")}
                className={`px-4 py-2 text-xs font-mono tracking-wider transition-colors ${
                  mode === "awakening"
                    ? "bg-danger-red/20 text-danger-red"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                🔴 AWAKENING
              </button>
            </div>

            {/* 分析按钮 */}
            <button
              id="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading || !scene.trim()}
              className="flex-1 py-2.5 rounded-md bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed font-mono tracking-wider"
            >
              {loading ? "⟳ ANALYZING..." : "▶ EXECUTE ANALYSIS"}
            </button>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mt-3 text-xs text-danger-red font-mono bg-danger-red/10 px-3 py-2 rounded-md">
              ⚠ {error}
            </div>
          )}
        </div>

        {/* 雷达图区 (1/3 宽度) */}
        <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center">
          <div className="flex items-center gap-2 mb-4 self-start">
            <div
              className={`w-2 h-2 rounded-full ${
                radarData ? "bg-danger-red animate-pulse-glow" : "bg-cyber-cyan"
              }`}
            />
            <span className="text-sm font-mono tracking-wider text-muted-foreground">
              {radarData ? "THREAT RADAR" : "PSYCHOLOGICAL PROFILE"}
            </span>
          </div>
          <RadarChart data={radarData} color={radarData ? "red" : "cyan"} />
          <p className="text-xs text-center text-muted-foreground font-mono mt-2">
            {radarData ? "实时威胁分析数据" : "执行觉醒模式分析后数据将在此显示"}
          </p>
        </div>
      </div>

      {/* 下半区：分析结果 */}
      {mode === "harmony" && harmonyResult && (
        <HarmonyPanel result={harmonyResult} />
      )}

      {mode === "awakening" && awakeningResult && (
        <AwakeningPanel result={awakeningResult} isPro={isPro} />
      )}

      {/* 指标卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="card-glow rounded-lg p-5 bg-card/80 backdrop-blur-sm">
          <p className="text-xs font-mono text-muted-foreground tracking-wider mb-2">
            EQ 需求评分
          </p>
          <p className="text-3xl font-bold font-mono text-cyber-cyan">
            {harmonyResult?.eq_score ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">和谐模式评估</p>
        </div>
        <div className="card-glow rounded-lg p-5 bg-card/80 backdrop-blur-sm">
          <p className="text-xs font-mono text-muted-foreground tracking-wider mb-2">
            威胁等级
          </p>
          <p className="text-3xl font-bold font-mono text-danger-red">
            {awakeningResult?.threat_level ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">觉醒模式评估</p>
        </div>
        <div className="card-glow rounded-lg p-5 bg-card/80 backdrop-blur-sm">
          <p className="text-xs font-mono text-muted-foreground tracking-wider mb-2">
            订阅状态
          </p>
          <p className="text-3xl font-bold font-mono text-cyber-green">
            {isPro ? "PRO" : "FREE"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {isPro ? "全功能已解锁" : "升级解锁觉醒模式完整输出"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   和谐模式结果面板
   ============================================================ */

function HarmonyPanel({ result }: { result: HarmonyResult }) {
  return (
    <div className="space-y-4">
      {/* 场景解读 */}
      <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-cyber-green" />
          <span className="text-sm font-mono tracking-wider text-cyber-green">
            HARMONY ANALYSIS
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              場景解読
            </h3>
            <p className="text-sm leading-relaxed">{result.scene_analysis}</p>
          </div>

          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              読み空気 · AIR READING
            </h3>
            <p className="text-sm leading-relaxed">{result.air_reading}</p>
          </div>

          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              非语言暗示
            </h3>
            <p className="text-sm leading-relaxed">{result.nonverbal_cues}</p>
          </div>

          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              面子管理
            </h3>
            <p className="text-sm leading-relaxed">{result.face_management}</p>
          </div>
        </div>
      </div>

      {/* 策略方案 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {result.strategies?.map((strategy, i) => (
          <div
            key={i}
            className="card-glow rounded-lg p-5 bg-card/80 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-cyber-green tracking-wider">
                {strategy.style}
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  strategy.risk_level === "低"
                    ? "bg-cyber-green/10 text-cyber-green"
                    : strategy.risk_level === "中"
                      ? "bg-yellow-500/10 text-yellow-400"
                      : "bg-danger-red/10 text-danger-red"
                }`}
              >
                RISK: {strategy.risk_level}
              </span>
            </div>
            <p className="text-sm leading-relaxed mb-3">
              {strategy.description}
            </p>
            <div className="bg-background/50 rounded p-3 border border-border/50">
              <p className="text-xs font-mono text-muted-foreground mb-1">
                话术模板
              </p>
              <p className="text-sm leading-relaxed italic">
                "{strategy.sample_response}"
              </p>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              收益: {strategy.relationship_benefit}
            </p>
          </div>
        ))}
      </div>

      {/* 核心建议 */}
      <div className="card-glow rounded-lg p-5 bg-cyber-green/5 border-cyber-green/20">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-mono text-cyber-green">
            ✦ CORE ADVICE
          </span>
        </div>
        <p className="text-sm leading-relaxed">{result.advice}</p>
      </div>
    </div>
  );
}

/* ============================================================
   觉醒模式结果面板
   ============================================================ */

function AwakeningPanel({
  result,
  isPro,
}: {
  result: AwakeningResult;
  isPro: boolean;
}) {
  return (
    <div className="space-y-4 relative">
      {/* 深度分析 */}
      <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-danger-red animate-pulse-glow" />
          <span className="text-sm font-mono tracking-wider text-danger-red">
            AWAKENING ANALYSIS
          </span>
          <span className="ml-auto text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded border border-border">
            THREAT_LV: {result.threat_level}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              深度人性分析
            </h3>
            <p className="text-sm leading-relaxed">{result.analysis}</p>
          </div>

          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              权力地图 · POWER MAP
            </h3>
            <p className="text-sm leading-relaxed">{result.power_map}</p>
          </div>

          <div>
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-1">
              社会交换分析 · EXCHANGE THEORY
            </h3>
            <p className="text-sm leading-relaxed">
              {result.exchange_analysis}
            </p>
          </div>
        </div>
      </div>

      {/* 认知偏差检测 + 决策方案 — 付费守卫 */}
      <div className="relative">
        {!isPro && (
          <div className="absolute inset-0 z-10 backdrop-blur-md bg-background/60 rounded-lg flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full border-2 border-danger-red/50 flex items-center justify-center">
              <span className="text-2xl">🔒</span>
            </div>
            <p className="text-sm font-mono text-foreground">
              觉醒模式完整输出需要 PRO 订阅
            </p>
            <p className="text-xs text-muted-foreground max-w-md text-center">
              升级后解锁：认知偏差检测、决策方案矩阵、风险概率评估
            </p>
            <button
              className="px-6 py-2 rounded-md bg-danger-red text-white text-sm font-mono tracking-wider hover:opacity-90 transition-opacity"
              onClick={() => alert("Stripe 支付集成待配置真实 Price ID")}
            >
              UPGRADE TO PRO →
            </button>
          </div>
        )}

        <div className={!isPro ? "pointer-events-none" : ""}>
          {/* 认知偏差 */}
          <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm mb-4">
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-3">
              认知偏差检测 · COGNITIVE BIAS SCAN
            </h3>
            <div className="space-y-2">
              {result.cognitive_biases?.map((bias, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0"
                >
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${
                      bias.severity === "极高"
                        ? "bg-danger-red/20 text-danger-red"
                        : bias.severity === "高"
                          ? "bg-orange-500/20 text-orange-400"
                          : "bg-yellow-500/20 text-yellow-400"
                    }`}
                  >
                    {bias.severity}
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      {bias.bias_name}
                      <span className="text-muted-foreground ml-2 text-xs">
                        → {bias.target}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {bias.impact}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 决策方案 */}
          <div className="card-glow rounded-lg p-6 bg-card/80 backdrop-blur-sm mb-4">
            <h3 className="text-xs font-mono text-muted-foreground tracking-wider mb-3">
              决策方案矩阵 · DECISION MATRIX
            </h3>
            <div className="space-y-2">
              {result.decisions?.map((decision, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0"
                >
                  <span className="text-xs font-mono text-danger-red shrink-0 mt-0.5">
                    [{String.fromCharCode(65 + i)}]
                  </span>
                  <p className="text-sm leading-relaxed">{decision}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 风险概率 */}
          <div className="card-glow rounded-lg p-5 bg-danger-red/5 border-danger-red/20">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-mono text-danger-red">
                ⚠ RISK PROBABILITY
              </span>
            </div>
            <p className="text-sm leading-relaxed">
              {result.risk_probability}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
