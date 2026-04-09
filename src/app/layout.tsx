import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AirSense | 决策避险系统",
  description:
    "AirSense — 面向高阶职场精英的双模态决策避险与心理画像系统。Harmony 和谐模式 · Awakening 觉醒模式。",
  keywords: ["AirSense", "决策避险", "心理画像", "职场策略"],
};

/**
 * 根布局 — 全站强制暗黑模式
 * NOTE: html 标签直接设置 class="dark" 确保 shadcn 组件正确应用暗黑变量
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        {/* 扫描线叠加层 — 赛博朋克终端观感 */}
        <div className="scanline-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
