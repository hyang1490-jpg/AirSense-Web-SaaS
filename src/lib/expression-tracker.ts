/**
 * face-api.js 封装层
 *
 * 职责：
 * 1. 加载预训练模型（来自 /public/models/）
 * 2. 单帧表情检测
 * 3. 计算衍生指标：疲劳度（EAR 算法）、紧张度（眉间距）
 *
 * 模型来源：face-api.js 官方权重
 * 设计原则：与 AirSense 现有 lib/ 风格一致（懒加载 + 静默降级）
 */

import * as faceapi from 'face-api.js';

// ===== 类型定义 =====

export type ExpressionScores = {
    neutral: number;
    happy: number;
    sad: number;
    angry: number;
    fearful: number;
    disgusted: number;
    surprised: number;
};

export type ExpressionFrame = {
    /** 采样时间戳（Unix ms） */
    timestamp: number;
    /** face-api.js 7 类表情概率（合计 ~1.0） */
    expressions: ExpressionScores;
    /** 疲劳度 0-1，基于 EAR（Eye Aspect Ratio） */
    fatigue_score: number;
    /** 紧张度 0-1，基于眉间距相对脸宽 */
    tension_score: number;
};

// ===== 模型加载（单例，避免重复 fetch） =====

let modelsLoaded = false;
let loadingPromise: Promise<void> | null = null;

/**
 * 加载 face-api.js 所需的所有模型权重。
 * 多次调用会复用同一个 Promise，避免并发重复加载。
 */
export async function loadModels(): Promise<void> {
    if (modelsLoaded) return;
    if (loadingPromise) return loadingPromise;

    const MODEL_URL = '/models';

    loadingPromise = Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
    ]).then(() => {
        modelsLoaded = true;
    });

    return loadingPromise;
}

// ===== 单帧检测 =====

/**
 * 对 video 元素当前帧做一次表情识别 + landmark 检测。
 * 没检测到人脸返回 null（不抛异常，方便调用侧静默降级）。
 */
export async function detectFrame(
    video: HTMLVideoElement
): Promise<ExpressionFrame | null> {
    if (!modelsLoaded) {
        console.warn('[expression-tracker] Models not loaded yet');
        return null;
    }

    const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceExpressions();

    if (!detection) return null;

    const fatigue = calculateFatigue(detection.landmarks);
    const tension = calculateTension(detection.landmarks);

    return {
        timestamp: Date.now(),
        expressions: detection.expressions as ExpressionScores,
        fatigue_score: fatigue,
        tension_score: tension,
    };
}

// ===== 衍生指标算法 =====

/**
 * EAR (Eye Aspect Ratio) 疲劳检测。
 * 来源：Soukupová & Čech, 2016
 * EAR < 0.2 通常表示眨眼/闭眼/疲劳
 */
function calculateFatigue(landmarks: faceapi.FaceLandmarks68): number {
    const leftEye = landmarks.getLeftEye();
    const rightEye = landmarks.getRightEye();
    const ear = (eyeAspectRatio(leftEye) + eyeAspectRatio(rightEye)) / 2;
    // 把 EAR 0.15-0.30 区间映射到疲劳度 1.0-0.0
    return Math.max(0, Math.min(1, (0.3 - ear) / 0.15));
}

function eyeAspectRatio(eye: faceapi.Point[]): number {
    const a = distance(eye[1], eye[5]);
    const b = distance(eye[2], eye[4]);
    const c = distance(eye[0], eye[3]);
    return (a + b) / (2 * c);
}

/**
 * 紧张度：眉间距相对脸宽。
 * 眉头靠近 → 紧张/愤怒；眉头舒展 → 放松。
 */
function calculateTension(landmarks: faceapi.FaceLandmarks68): number {
    const leftBrow = landmarks.getLeftEyeBrow();
    const rightBrow = landmarks.getRightEyeBrow();
    const browDistance = distance(leftBrow[4], rightBrow[0]);

    const jaw = landmarks.getJawOutline();
    const faceWidth = distance(jaw[0], jaw[16]);

    if (faceWidth === 0) return 0;
    const ratio = browDistance / faceWidth;
    // 把 ratio 0.10-0.15 区间映射到紧张度 1.0-0.0
    return Math.max(0, Math.min(1, (0.15 - ratio) / 0.05));
}

function distance(p1: faceapi.Point, p2: faceapi.Point): number {
    return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

// ===== 序列聚合（提供给 API / 研究脚本用） =====

export type ExpressionSummary = {
    duration_sec: number;
    sample_count: number;
    avg_neutral: number;
    avg_happy: number;
    avg_sad: number;
    avg_angry: number;
    avg_fearful: number;
    avg_disgusted: number;
    avg_surprised: number;
    avg_fatigue: number;
    avg_tension: number;
    max_fatigue: number;
    max_tension: number;
};

/**
 * 把若干 ExpressionFrame 聚合成一份统计摘要。
 * 这是后续传给 LLM / 写入 analysis_history 的格式。
 */
export function summarizeFrames(frames: ExpressionFrame[]): ExpressionSummary {
    if (frames.length === 0) {
        return {
            duration_sec: 0,
            sample_count: 0,
            avg_neutral: 0,
            avg_happy: 0,
            avg_sad: 0,
            avg_angry: 0,
            avg_fearful: 0,
            avg_disgusted: 0,
            avg_surprised: 0,
            avg_fatigue: 0,
            avg_tension: 0,
            max_fatigue: 0,
            max_tension: 0,
        };
    }

    const n = frames.length;
    const avg = (key: keyof ExpressionScores) =>
        frames.reduce((s, f) => s + f.expressions[key], 0) / n;

    return {
        duration_sec: Math.round((frames[n - 1].timestamp - frames[0].timestamp) / 1000),
        sample_count: n,
        avg_neutral: avg('neutral'),
        avg_happy: avg('happy'),
        avg_sad: avg('sad'),
        avg_angry: avg('angry'),
        avg_fearful: avg('fearful'),
        avg_disgusted: avg('disgusted'),
        avg_surprised: avg('surprised'),
        avg_fatigue: frames.reduce((s, f) => s + f.fatigue_score, 0) / n,
        avg_tension: frames.reduce((s, f) => s + f.tension_score, 0) / n,
        max_fatigue: Math.max(...frames.map((f) => f.fatigue_score)),
        max_tension: Math.max(...frames.map((f) => f.tension_score)),
    };
}