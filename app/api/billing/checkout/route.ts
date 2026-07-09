import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getStripe, STRIPE_PRICE_MAP, CREDIT_PACK_PRICES } from "@/lib/billing/stripe";
import { getOrCreateStripeCustomer } from "@/lib/billing/stripe";
import { errorResponse } from "@/lib/api/errors";

const CheckoutSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("subscription"),
    planId: z.enum(["starter", "pro", "ultra"]),
    interval: z.enum(["monthly", "yearly"]),
  }),
  z.object({
    type: z.literal("credits"),
    pack: z.enum(["25k", "100k", "500k"]),
  }),
]);

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return errorResponse("unauthorized", "Authentication required", 401);

  const user = await currentUser();
  if (!user) return errorResponse("unauthorized", "User not found", 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("invalid_input", "Invalid JSON", 400);
  }

  const parsed = CheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }

  const email = user.emailAddresses[0]?.emailAddress ?? "";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const stripe = getStripe();

  const customerId = await getOrCreateStripeCustomer(userId, email);

  try {
    if (parsed.data.type === "subscription") {
      const priceId = STRIPE_PRICE_MAP[parsed.data.planId]?.[parsed.data.interval];
      if (!priceId) {
        return errorResponse("invalid_input", `Price not configured for ${parsed.data.planId} ${parsed.data.interval}`, 400);
      }

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        mode: "subscription",
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${appUrl}/billing?success=1`,
        cancel_url: `${appUrl}/billing?canceled=1`,
        metadata: { userId, planId: parsed.data.planId },
        subscription_data: { metadata: { userId, planId: parsed.data.planId } },
      });

      return NextResponse.json({ url: session.url });
    } else {
      const priceId = CREDIT_PACK_PRICES[parsed.data.pack];
      if (!priceId) {
        return errorResponse("invalid_input", `Credit pack price not configured: ${parsed.data.pack}`, 400);
      }

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ["card"],
        mode: "payment",
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${appUrl}/billing?credits_success=1`,
        cancel_url: `${appUrl}/billing?canceled=1`,
        metadata: { userId, creditPack: parsed.data.pack },
      });

      return NextResponse.json({ url: session.url });
    }
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return errorResponse("processing_failed", "Failed to create checkout session", 500);
  }
}
