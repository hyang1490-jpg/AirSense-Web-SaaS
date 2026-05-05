/**
 * /test-expression — 表情采集独立测试页
 *
 * 用途：v0.2-multimodal 分支专用 demo，验证 face-api.js 端到端链路。
 * 不接 AirSense 主分析流程，避免污染线上路径。
 *
 * 访问：http://localhost:3000/test-expression
 */

'use client';

import { useState } from 'react';
import { ExpressionMonitor } from '@/components/monitor/expression-monitor';
import {
    summarizeFrames,
    type ExpressionFrame,
} from '@/lib/expression-tracker';

export default function TestExpressionPage() {
    const [frames, setFrames] = useState<ExpressionFrame[]>([]);

    const summary = summarizeFrames(frames);

    return (
        <div className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
            <div className="mx-auto max-w-3xl space-y-6">
                {/* Header */}
                <header className="space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-cyan-500">
                        AirSense v0.2-multimodal · Lab
                    </div>
                    <h1 className="text-2xl font-semibold">表情采集测试页</h1>
                    <p className="text-sm text-zinc-500">
                        点「开始」启用摄像头。face-api.js 在浏览器本地运行，不上传任何视频流。
                    </p>
                </header>

                {/* 实时监控组件 */}
                <ExpressionMonitor onFramesChange={setFrames} intervalMs={1000} />

                {/* 累计统计 */}
                {frames.length > 0 && (
                    <section className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 font-mono text-sm">
                        <h2 className="mb-3 text-zinc-400">累计统计</h2>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                            <Row label="采样数" value={summary.sample_count.toString()} />
                            <Row label="持续时间" value={`${summary.duration_sec}s`} />
                            <Row label="平均疲劳" value={`${(summary.avg_fatigue * 100).toFixed(1)}%`} />
                            <Row label="最高疲劳" value={`${(summary.max_fatigue * 100).toFixed(1)}%`} />
                            <Row label="平均紧张" value={`${(summary.avg_tension * 100).toFixed(1)}%`} />
                            <Row label="最高紧张" value={`${(summary.max_tension * 100).toFixed(1)}%`} />
                            <Row label="平静均值" value={`${(summary.avg_neutral * 100).toFixed(1)}%`} />
                            <Row label="愉悦均值" value={`${(summary.avg_happy * 100).toFixed(1)}%`} />
                            <Row label="悲伤均值" value={`${(summary.avg_sad * 100).toFixed(1)}%`} />
                            <Row label="愤怒均值" value={`${(summary.avg_angry * 100).toFixed(1)}%`} />
                        </div>
                    </section>
                )}

                {/* 调试 JSON */}
                {frames.length > 0 && (
                    <details className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 font-mono text-xs">
                        <summary className="cursor-pointer text-zinc-500 hover:text-zinc-300">
                            查看最近 5 帧原始数据 (debug)
                        </summary>
                        <pre className="mt-3 overflow-x-auto text-zinc-400">
                            {JSON.stringify(frames.slice(-5), null, 2)}
                        </pre>
                    </details>
                )}
            </div>
        </div>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between">
            <span className="text-zinc-500">{label}</span>
            <span className="tabular-nums text-zinc-200">{value}</span>
        </div>
    );
}