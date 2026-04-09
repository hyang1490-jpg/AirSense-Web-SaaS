import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

// NOTE: 强制动态路由，禁止构建时预渲染
export const dynamic = "force-dynamic";

type PlanKey = "pro" | "flagship";

/**
 * POST /api/checkout-sessions
 * 创建 Stripe Checkout Session，返回跳转 URL
 * 请求体：{ plan: "pro" | "flagship" }
 */
export async function POST(request: Request) {
  try {
    /**
     * 两档订阅计划定价 ID 映射
     * NOTE: 在函数体内读取，避免构建时环境变量缺失
     */
    const PRICE_IDS: Record<PlanKey, string> = {
      pro: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID!,
      flagship: process.env.NEXT_PUBLIC_STRIPE_FLAGSHIP_PRICE_ID!,
    };

    const { plan } = (await request.json()) as { plan: PlanKey };

    // 校验计划类型
    if (!plan || !PRICE_IDS[plan]) {
      return NextResponse.json(
        { error: "无效的订阅计划类型" },
        { status: 400 }
      );
    }

    // 获取当前登录用户
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "未认证，请先登录" },
        { status: 401 }
      );
    }

    // 查询或创建 Stripe Customer
    const { data: profile } = await supabase
      .from("users")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;

      // 回写 stripe_customer_id 到 users 表
      await supabase
        .from("users")
        .update({ stripe_customer_id: customerId })
        .eq("id", user.id);
    }

    // 创建 Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [
        {
          price: PRICE_IDS[plan],
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?checkout=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?checkout=canceled`,
      metadata: {
        supabase_user_id: user.id,
        plan,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "创建支付会话失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
