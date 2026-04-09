import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * 服务端 Supabase 客户端
 * NOTE: 仅在 Server Components / Route Handlers / Server Actions 中使用
 * 通过 Next.js cookies() 实现 session 同步
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // NOTE: Server Component 中无法写 cookie，此处静默忽略
            // 实际的 cookie 写入由 middleware 处理
          }
        },
      },
    }
  );
}
