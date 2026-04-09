"use client";

/**
 * 雷达图组件 — 纯 SVG 实现，支持动态数据
 * 用于展示心理画像六维数据
 *
 * NOTE: 支持动态 data props，数据变化时自动更新多边形
 * CSS transition 实现平滑过渡动画
 */

interface RadarChartProps {
  /** 维度名 → 分值(0-100) 的映射 */
  data?: Record<string, number>;
  /** 高亮颜色，默认冰蓝 */
  color?: "cyan" | "green" | "red";
}

// NOTE: 颜色映射使用 oklch 保持全站一致
const COLOR_MAP = {
  cyan: {
    fill: "oklch(0.78 0.15 195 / 15%)",
    stroke: "oklch(0.78 0.15 195 / 60%)",
    dot: "oklch(0.78 0.15 195)",
  },
  green: {
    fill: "oklch(0.72 0.2 155 / 15%)",
    stroke: "oklch(0.72 0.2 155 / 60%)",
    dot: "oklch(0.72 0.2 155)",
  },
  red: {
    fill: "oklch(0.65 0.25 25 / 15%)",
    stroke: "oklch(0.65 0.25 25 / 60%)",
    dot: "oklch(0.65 0.25 25)",
  },
};

/** 默认维度（觉醒模式六维） */
const DEFAULT_DIMENSIONS = [
  "权力动态",
  "利益博弈",
  "认知偏差",
  "情绪控制",
  "威胁评估",
  "策略深度",
];

export default function RadarChart({
  data,
  color = "cyan",
}: RadarChartProps) {
  const size = 240;
  const center = size / 2;
  const radius = 80;
  const levels = 4;

  // 从 data 中提取维度名和值，如果没有 data 则使用默认维度
  const dimensions = data ? Object.keys(data) : DEFAULT_DIMENSIONS;
  const values = data
    ? Object.values(data).map((v) => Math.min(100, Math.max(0, v)))
    : dimensions.map(() => 0);

  const angleStep = (2 * Math.PI) / dimensions.length;
  const colors = COLOR_MAP[color];

  /**
   * 计算正多边形的顶点坐标
   * @param r 半径比例（0-1 表示最大半径的百分比）
   */
  const getPolygonPoints = (ratios: number[]): string => {
    return ratios
      .map((ratio, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const r = ratio * radius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return `${x},${y}`;
      })
      .join(" ");
  };

  /** 等比例网格多边形 */
  const getGridPoints = (r: number): string => {
    return dimensions
      .map((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return `${x},${y}`;
      })
      .join(" ");
  };

  // 数据多边形的比例值（0-1）
  const dataRatios = values.map((v) => v / 100);
  const hasData = values.some((v) => v > 0);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={hasData ? "opacity-100" : "opacity-50"}
    >
      {/* 背景网格层 */}
      {Array.from({ length: levels }, (_, i) => (
        <polygon
          key={`level-${i}`}
          points={getGridPoints(((i + 1) / levels) * radius)}
          fill="none"
          stroke="oklch(1 0 0 / 8%)"
          strokeWidth="0.5"
        />
      ))}

      {/* 轴线 */}
      {dimensions.map((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x = center + radius * Math.cos(angle);
        const y = center + radius * Math.sin(angle);
        return (
          <line
            key={`axis-${i}`}
            x1={center}
            y1={center}
            x2={x}
            y2={y}
            stroke="oklch(1 0 0 / 8%)"
            strokeWidth="0.5"
          />
        );
      })}

      {/* 数据多边形 — CSS transition 实现平滑动画 */}
      <polygon
        points={hasData ? getPolygonPoints(dataRatios) : getGridPoints(8)}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth="1.5"
        style={{
          transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />

      {/* 数据点 */}
      {hasData &&
        dataRatios.map((ratio, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const r = ratio * radius;
          const cx = center + r * Math.cos(angle);
          const cy = center + r * Math.sin(angle);
          return (
            <circle
              key={`dot-${i}`}
              cx={cx}
              cy={cy}
              r="3"
              fill={colors.dot}
              style={{
                transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          );
        })}

      {/* 维度标签 */}
      {dimensions.map((label, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const labelR = radius + 22;
        const x = center + labelR * Math.cos(angle);
        const y = center + labelR * Math.sin(angle);
        return (
          <text
            key={`label-${i}`}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-muted-foreground"
            fontSize="9"
            fontFamily="monospace"
          >
            {label}
          </text>
        );
      })}

      {/* 数值标签（有数据时显示） */}
      {hasData &&
        values.map((value, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const r = (value / 100) * radius + 12;
          const x = center + r * Math.cos(angle);
          const y = center + r * Math.sin(angle);
          return (
            <text
              key={`value-${i}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="8"
              fontFamily="monospace"
              fill={colors.dot}
              style={{
                transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              {value}
            </text>
          );
        })}
    </svg>
  );
}
