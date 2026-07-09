import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, CREDIT_PACK_AMOUNTS } from "@/lib/billing/stripe";
import { requireDb } from "@/lib/db";
import { users, subscriptions, creditTransactions } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { resetPeriodUsage } from "@/lib/usage/meter";

export const maxDuration = 30;

function getPlanFromPriceId(priceId: string): string | null {
  const starterM = process.env.STRIPE_PRICE_STARTER_MONTHLY;
  const starterY = process.env.STRIPE_PRICE_STARTER_YEARLY;
  const proM = process.env.STRIPE_PRICE_PRO_MONTHLY;
  const proY = process.env.STRIPE_PRICE_PRO_YEARLY;
  const ultraM = process.env.STRIPE_PRICE_ULTRA_MONTHLY;
  const ultraY = process.env.STRIPE_PRICE_ULTRA_YEARLY;

  if (priceId === starterM || priceId === starterY) return "starter";
  if (priceId === proM || priceId === proY) return "pro";
  if (priceId === ultraM || priceId === ultraY) return "ultra";
  return null;
}

function getCreditPackFromPriceId(priceId: string): string | null {
  if (priceId === process.env.STRIPE_PRICE_CREDITS_25K) return "25k";
  if (priceId === process.env.STRIPE_PRICE_CREDITS_100K) return "100k";
  if (priceId === process.env.STRIPE_PRICE_CREDITS_500K) return "500k";
  return null;
}

export async function POST(req: Request) {
  const body = await req.text();
  const headerPayload = await headers();
  const signature = headerPayload.get("stripe-signature");

  if (!signature) {
    return new NextResponse("Missing stripe-signature", { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET not configured");
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook verification failed:", err);
    return new NextResponse("Webhook signature verification failed", { status: 400 });
  }

  const db = requireDb();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        if (!userId) break;

        if (session.mode === "payment" && session.payment_status === "paid") {
          // Credit pack purchase
          const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 1 });
          const priceId = lineItems.data[0]?.price?.id;
          if (!priceId) break;

          const pack = getCreditPackFromPriceId(priceId);
          if (!pack) break;

          const amount = CREDIT_PACK_AMOUNTS[pack];
          await db
            .update(users)
            .set({
              apiCreditsBalance: sql`${users.apiCreditsBalance} + ${amount}`,
              updatedAt: new Date(),
            })
            .where(eq(users.id, userId));

          await db.insert(creditTransactions).values({
            userId,
            amount,
            source: "purchase",
            referenceId: session.id,
            description: `Credit pack purchase: ${pack} credits`,
          });
        }
        break;
      }

      case "customer.subscription.updated":
      case "customer.subscription.created": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.userId;
        if (!userId) break;

        const priceId = sub.items.data[0]?.price?.id;
        const planId = priceId ? getPlanFromPriceId(priceId) : null;

        if (planId) {
          await db
            .update(users)
            .set({ planId, updatedAt: new Date() })
            .where(eq(users.id, userId));
        }

        const interval = sub.items.data[0]?.price?.recurring?.interval ?? "month";
        const periodEnd = new Date((((sub as any).current_period_end) ?? 0) * 1000);

        const existing = await db
          .select({ id: subscriptions.id })
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubscriptionId, sub.id))
          .limit(1);

        if (existing.length > 0) {
          await db
            .update(subscriptions)
            .set({
              status: sub.status,
              planId: planId ?? undefined,
              currentPeriodEnd: periodEnd,
              billingInterval: interval,
              updatedAt: new Date(),
            })
            .where(eq(subscriptions.stripeSubscriptionId, sub.id));
        } else {
          await db.insert(subscriptions).values({
            userId,
            stripeCustomerId: sub.customer as string,
            stripeSubscriptionId: sub.id,
            planId: planId ?? "free",
            status: sub.status,
            billingInterval: interval,
            currentPeriodEnd: periodEnd,
          });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const userId = sub.metadata?.userId;
        if (!userId) break;

        await db
          .update(users)
          .set({ planId: "free", updatedAt: new Date() })
          .where(eq(users.id, userId));

        await db
          .update(subscriptions)
          .set({ status: "canceled", updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, sub.id));
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Find user by customer id in subscriptions table
        const subRows = await db
          .select({ userId: subscriptions.userId })
          .from(subscriptions)
          .where(eq(subscriptions.stripeCustomerId, customerId))
          .limit(1);

        if (subRows.length > 0) {
          await resetPeriodUsage(subRows[0].userId);
        }
        break;
      }

      default:
        // Ignore other events
        break;
    }
  } catch (err) {
    console.error(`Stripe webhook handler error (${event.type}):`, err);
    return new NextResponse("Handler error", { status: 500 });
  }

  return NextResponse.json({ received: true });
}
