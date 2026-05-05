/**
 * ExpressionMonitor — 表情采集 UI 组件
 *
 * 职责：
 * 1. 触发 useExpressionStream 的 start/stop
 * 2. 实时显示当前表情概率 + 疲劳/紧张指标
 * 3. 显示采样数 / 时长 / 错误状态
 *
 * 设计原则：
 * - 受控组件：父组件通过 onFramesChange 拿到表情序列
 * - 与 AirSense 赛博朋克风格对齐（暗色 + mono + 品牌色）
 * - 无图表库，纯 div + tailwind 进度条
 */

'use client';

import { useEffect } from 'react';
import { useExpressionStream } from '@/hooks/useExpressionStream';
import type { ExpressionFrame } from '@/lib/expression-tracker';

export type ExpressionMonitorProps = {
    /** 父组件订阅 frames 变化（用于在分析时一起提交） */
    onFramesChange?: (frames: ExpressionFrame[]) => void;
    /** 采样间隔（ms），默认 1000 */
    intervalMs?: number;
    /** 自定义 className */
    className?: string;
};

export function ExpressionMonitor({
    onFramesChange,
    intervalMs = 1000,
    className = '',
}: ExpressionMonitorProps) {
    const { status, frames, errorMessage, latestFrame, start, stop, reset } =
        useExpressionStream({ intervalMs });

    // 把 frames 同步给父组件
    useEffect(() => {
        onFramesChange?.(frames);
    }, [frames, onFramesChange]);

    const isRunning = status === 'running';
    const isLoading = status === 'loading';
    const isError = status === 'error';

    return (
        <div
            className={`rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 font-mono text-sm ${className}`}
        >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div
                        className={`h-2 w-2 rounded-full ${isRunning
                                ? 'animate-pulse bg-green-500'
                                : isError
                                    ? 'bg-red-500'
                                    : isLoading
                                        ? 'animate-pulse bg-yellow-500'
                                        : 'bg-zinc-600'
                            }`}
                    />
                    <span className="text-zinc-400">
                        表情采集 ·{' '}
                        <span className="text-zinc-200">
                            {status === 'idle' && '未启动'}
                            {status === 'loading' && '加载中…'}
                            {status === 'running' && `采样中 (${frames.length} 帧)`}
                            {status === 'error' && '错误'}
                        </span>
                    </span>
                </div>

                <div className="flex gap-2">
                    {!isRunning ? (
                        <button
                            type="button"
                            onClick={() => void start()}
                            disabled={isLoading}
                            className="rounded border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-50"
                        >
                            {isLoading ? '加载中' : '开始'}
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={stop}
                            className="rounded border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs text-red-300 transition hover:bg-red-500/20"
                        >
                            停止
                        </button>
                    )}
                    {frames.length > 0 && !isRunning && (
                        <button
                            type="button"
                            onClick={reset}
                            className="rounded border border-zinc-700 px-3 py-1 text-xs text-zinc-400 transition hover:bg-zinc-800"
                        >
                            重置
                        </button>
                    )}
                </div>
            </div>

            {/* 错误信息 */}
            {isError && errorMessage && (
                <div className="mb-3 rounded border border-red-500/40 bg-red-500/10 p-2 text-xs text-red-300">
                    {errorMessage}
                </div>
            )}

            {/* 实时显示 */}
            {latestFrame ? (
                <div className="space-y-2">
                    {/* 疲劳/紧张指标 */}
                    <div className="grid grid-cols-2 gap-3">
                        <Metric
                            label="疲劳度"
                            value={latestFrame.fatigue_score}
                            colorFrom="from-amber-500/30"
                            colorTo="to-amber-500"
                        />
                        <Metric
                            label="紧张度"
                            value={latestFrame.tension_score}
                            colorFrom="from-rose-500/30"
                            colorTo="to-rose-500"
                        />
                    </div>

                    {/* 7类表情 */}
                    <div className="space-y-1">
                        {(
                            Object.entries(latestFrame.expressions) as [
                                keyof ExpressionFrame['expressions'],
                                number,
                            ][]
                        )
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 5)
                            .map(([key, value]) => (
                                <div key={key} className="flex items-center gap-2">
                                    <span className="w-20 shrink-0 text-xs text-zinc-500">
                                        {EXPRESSION_LABEL[key]}
                                    </span>
                                    <div className="h-1.5 flex-1 overflow-hidden rounded bg-zinc-900">
                                        <div
                                            className="h-full bg-gradient-to-r from-cyan-500/30 to-cyan-400 transition-all"
                                            style={{ width: `${value * 100}%` }}
                                        />
                                    </div>
                                    <span className="w-12 shrink-0 text-right text-xs tabular-nums text-zinc-400">
                                        {(value * 100).toFixed(0)}%
                                    </span>
                                </div>
                            ))}
                    </div>
                </div>
            ) : (
                <div className="py-6 text-center text-xs text-zinc-600">
                    {isRunning
                        ? '等待人脸进入画面…'
                        : '点「开始」启用摄像头并采集表情数据'}
                </div>
            )}
        </div>
    );
}

// ===== 子组件 =====

function Metric({
    label,
    value,
    colorFrom,
    colorTo,
}: {
    label: string;
    value: number;
    colorFrom: string;
    colorTo: string;
}) {
    return (
        <div>
            <div className="mb-1 flex items-baseline justify-between">
                <span className="text-xs text-zinc-500">{label}</span>
                <span className="text-xs tabular-nums text-zinc-300">
                    {(value * 100).toFixed(0)}%
                </span>
            </div>
            <div className="h-2 overflow-hidden rounded bg-zinc-900">
                <div
                    className={`h-full bg-gradient-to-r ${colorFrom} ${colorTo} transition-all`}
                    style={{ width: `${value * 100}%` }}
                />
            </div>
        </div>
    );
}

const EXPRESSION_LABEL: Record<keyof ExpressionFrame['expressions'], string> = {
    neutral: '平静',
    happy: '愉悦',
    sad: '悲伤',
    angry: '愤怒',
    fearful: '恐惧',
    disgusted: '厌恶',
    surprised: '惊讶',
};