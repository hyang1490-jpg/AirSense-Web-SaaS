import Stripe from "stripe";

/**
 * Stripe SDK 懒初始化
 * NOTE: 使用 getter 延迟初始化，避免构建阶段因缺少环境变量而报错
 * 仅在服务端使用（Route Handlers / Server Actions）
 */
let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-02-25.clover",
      typescript: true,
    });
  }
  return stripeInstance;
}

// NOTE: 向后兼容 — 但推荐使用 getStripe() 函数
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    return Reflect.get(getStripe(), prop);
  },
});
