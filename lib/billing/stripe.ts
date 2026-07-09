import "server-only";
import Stripe from "stripe";

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
    stripeClient = new Stripe(key, { apiVersion: "2026-06-24.dahlia" });
  }
  return stripeClient;
}

export const STRIPE_PRICE_MAP: Record<string, Record<string, string | undefined>> = {
  starter: {
    monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY,
    yearly: process.env.STRIPE_PRICE_STARTER_YEARLY,
  },
  pro: {
    monthly: process.env.STRIPE_PRICE_PRO_MONTHLY,
    yearly: process.env.STRIPE_PRICE_PRO_YEARLY,
  },
  ultra: {
    monthly: process.env.STRIPE_PRICE_ULTRA_MONTHLY,
    yearly: process.env.STRIPE_PRICE_ULTRA_YEARLY,
  },
};

export const CREDIT_PACK_PRICES: Record<string, string | undefined> = {
  "25k": process.env.STRIPE_PRICE_CREDITS_25K,
  "100k": process.env.STRIPE_PRICE_CREDITS_100K,
  "500k": process.env.STRIPE_PRICE_CREDITS_500K,
};

export const CREDIT_PACK_AMOUNTS: Record<string, number> = {
  "25k": 25000,
  "100k": 100000,
  "500k": 500000,
};

export async function getOrCreateStripeCustomer(
  userId: string,
  email: string
): Promise<string> {
  const stripe = getStripe();
  const existing = await stripe.customers.search({
    query: `metadata['userId']:'${userId}'`,
    limit: 1,
  });

  if (existing.data.length > 0) {
    return existing.data[0].id;
  }

  const customer = await stripe.customers.create({
    email,
    metadata: { userId },
  });

  return customer.id;
}
