/**
 * useExpressionStream — 表情数据流 React Hook
 *
 * 职责：
 * 1. 申请摄像头权限
 * 2. 加载 face-api 模型（懒加载，只一次）
 * 3. 按固定间隔采样表情，累积到 frames[]
 * 4. 暴露 status / frames / start / stop / reset 给上层
 *
 * 设计原则：
 * - 客户端组件专用（'use client'）
 * - 自动管理 MediaStream 生命周期，避免摄像头泄漏
 * - 任何阶段失败都进入 'error' 状态，不抛异常
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
    detectFrame,
    loadModels,
    type ExpressionFrame,
} from '@/lib/expression-tracker';

export type StreamStatus =
    | 'idle' // 未启动
    | 'loading' // 模型加载 / 摄像头授权中
    | 'running' // 采样中
    | 'error'; // 出错

export type UseExpressionStreamOptions = {
    /** 采样间隔（ms），默认 1000 = 1Hz */
    intervalMs?: number;
    /** 是否在 hook 卸载时自动 stop（默认 true） */
    autoStopOnUnmount?: boolean;
};

export type UseExpressionStreamReturn = {
    status: StreamStatus;
    frames: ExpressionFrame[];
    errorMessage: string | null;
    /** 当前帧（最近一帧），方便实时 UI 显示 */
    latestFrame: ExpressionFrame | null;
    start: () => Promise<void>;
    stop: () => void;
    reset: () => void;
};

export function useExpressionStream(
    options: UseExpressionStreamOptions = {}
): UseExpressionStreamReturn {
    const { intervalMs = 1000, autoStopOnUnmount = true } = options;

    const [status, setStatus] = useState<StreamStatus>('idle');
    const [frames, setFrames] = useState<ExpressionFrame[]>([]);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [latestFrame, setLatestFrame] = useState<ExpressionFrame | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const stop = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setStatus('idle');
    }, []);

    const start = useCallback(async () => {
        setStatus('loading');
        setErrorMessage(null);

        try {
            // 1. 加载模型（首次约 3-5 秒，之后秒级）
            await loadModels();

            // 2. 申请摄像头
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' },
                audio: false,
            });
            streamRef.current = stream;

            // 3. 准备 video 元素（隐藏，仅用作 face-api 输入源）
            if (!videoRef.current) {
                videoRef.current = document.createElement('video');
                videoRef.current.autoplay = true;
                videoRef.current.playsInline = true;
                videoRef.current.muted = true;
            }
            videoRef.current.srcObject = stream;
            await videoRef.current.play();

            // 4. 启动采样循环
            intervalRef.current = setInterval(async () => {
                if (!videoRef.current) return;
                try {
                    const frame = await detectFrame(videoRef.current);
                    if (frame) {
                        setFrames((prev) => [...prev, frame]);
                        setLatestFrame(frame);
                    }
                } catch (err) {
                    // 单帧失败不致命，继续采样
                    console.warn('[useExpressionStream] detect failed:', err);
                }
            }, intervalMs);

            setStatus('running');
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            console.error('[useExpressionStream] start failed:', msg);
            setErrorMessage(msg);
            setStatus('error');
            stop();
        }
    }, [intervalMs, stop]);

    const reset = useCallback(() => {
        setFrames([]);
        setLatestFrame(null);
    }, []);

    // 卸载清理
    useEffect(() => {
        return () => {
            if (autoStopOnUnmount) stop();
        };
    }, [autoStopOnUnmount, stop]);

    return {
        status,
        frames,
        errorMessage,
        latestFrame,
        start,
        stop,
        reset,
    };
}