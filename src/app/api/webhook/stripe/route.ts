import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createClient } from "@supabase/supabase-js";

// NOTE: 强制动态路由，禁止构建时预渲染
export const dynamic = "force-dynamic";

/**
 * Supabase Admin 客户端懒初始化 — 使用 service_role 绕过 RLS
 * NOTE: 仅在 Webhook 处理中使用，绝不暴露给前端
 */
function getSupabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}

/**
 * POST /api/webhook/stripe
 * Stripe Webhook 端点 — 监听支付与订阅生命周期事件
 * 
 * 监听事件：
 * - checkout.session.completed: 首次支付成功
 * - customer.subscription.updated: 订阅状态变更
 * - customer.subscription.deleted: 订阅取消/过期
 */
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook 签名验证失败";
    console.error(`⚠ Webhook signature verification failed: ${message}`);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.supabase_user_id;
        const plan = session.metadata?.plan as string;
        const subscriptionId = session.subscription as string;

        if (userId && subscriptionId) {
          // 获取订阅详情
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          // NOTE: 新版 Stripe SDK 中 period 信息在 items 级别
          const item = subscription.items.data[0];

          await getSupabaseAdmin().from("subscriptions").upsert(
            {
              user_id: userId,
              stripe_subscription_id: subscriptionId,
              plan_type: plan || "pro",
              plan_status: subscription.status,
              current_period_start: item?.current_period_start
                ? new Date(item.current_period_start * 1000).toISOString()
                : null,
              current_period_end: item?.current_period_end
                ? new Date(item.current_period_end * 1000).toISOString()
                : null,
            },
            { onConflict: "user_id" }
          );
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const stripeSubId = subscription.id;
        const updatedItem = subscription.items.data[0];

        await getSupabaseAdmin()
          .from("subscriptions")
          .update({
            plan_status: subscription.status,
            current_period_start: updatedItem?.current_period_start
              ? new Date(updatedItem.current_period_start * 1000).toISOString()
              : null,
            current_period_end: updatedItem?.current_period_end
              ? new Date(updatedItem.current_period_end * 1000).toISOString()
              : null,
          })
          .eq("stripe_subscription_id", stripeSubId);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const stripeSubId = subscription.id;

        // NOTE: 软删除 — 标记订阅失效而非物理删除
        await getSupabaseAdmin()
          .from("subscriptions")
          .update({
            plan_status: "canceled",
            is_deleted: true,
          })
          .eq("stripe_subscription_id", stripeSubId);
        break;
      }

      default:
        // 未处理的事件类型，静默忽略
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook 处理失败";
    console.error(`Webhook handler error: ${message}`);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
