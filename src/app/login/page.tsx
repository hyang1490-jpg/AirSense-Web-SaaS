"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

/**
 * 登录/注册页面 — 邮箱密码双 Tab 切换
 * 认证方式：Supabase Auth (signInWithPassword / signUp)
 */
export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
      } else {
        // NOTE: refresh() 确保 middleware 中的 session cookie 同步
        router.refresh();
        router.push("/dashboard");
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // NOTE: 指定确认邮件回调 URL，用 NEXT_PUBLIC_SITE_URL 确保线上环境正确
          emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        },
      });
      if (error) {
        setError(error.message);
      } else {
        setMessage("注册确认邮件已发送，请查收邮箱。");
      }
    }

    setLoading(false);
  };

  return (
    <div className="relative min-h-screen grid-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse-glow" />
          <span className="text-xl font-bold tracking-widest font-mono">
            AIRSENSE
          </span>
        </div>

        {/* 卡片 */}
        <div className="card-glow rounded-lg bg-card/80 backdrop-blur-sm p-8">
          {/* Tab 切换 */}
          <div className="flex mb-8 border-b border-border">
            <button
              id="login-tab"
              onClick={() => {
                setIsLogin(true);
                setError(null);
                setMessage(null);
              }}
              className={`flex-1 pb-3 text-sm font-mono tracking-wider transition-colors ${
                isLogin
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              SIGN_IN
            </button>
            <button
              id="register-tab"
              onClick={() => {
                setIsLogin(false);
                setError(null);
                setMessage(null);
              }}
              className={`flex-1 pb-3 text-sm font-mono tracking-wider transition-colors ${
                !isLogin
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              REGISTER
            </button>
          </div>

          {/* 表单 */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-mono text-muted-foreground mb-1.5 tracking-wider"
              >
                EMAIL
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="operative@airsense.io"
                className="w-full px-4 py-2.5 rounded-md bg-background border border-border text-foreground text-sm font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary transition-shadow"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-mono text-muted-foreground mb-1.5 tracking-wider"
              >
                PASSWORD
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-md bg-background border border-border text-foreground text-sm font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary transition-shadow"
              />
            </div>

            {/* 错误/提示信息 */}
            {error && (
              <div className="text-xs text-danger-red font-mono bg-danger-red/10 px-3 py-2 rounded-md">
                ⚠ {error}
              </div>
            )}
            {message && (
              <div className="text-xs text-cyber-green font-mono bg-cyber-green/10 px-3 py-2 rounded-md">
                ✓ {message}
              </div>
            )}

            <button
              id="submit-btn"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-md bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed font-mono tracking-wider"
            >
              {loading
                ? "PROCESSING..."
                : isLogin
                  ? "AUTHENTICATE →"
                  : "INITIALIZE ACCOUNT →"}
            </button>
          </form>
        </div>

        {/* 底部安全提示 */}
        <p className="mt-6 text-center text-xs text-muted-foreground font-mono">
          <span className="text-cyber-cyan">■</span> 128-bit TLS encrypted
          session
        </p>
      </div>
    </div>
  );
}
