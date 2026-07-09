import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getStripe, getOrCreateStripeCustomer } from "@/lib/billing/stripe";
import { errorResponse } from "@/lib/api/errors";

export async function POST() {
  const { userId } = await auth();
  if (!userId) return errorResponse("unauthorized", "Authentication required", 401);

  const user = await currentUser();
  if (!user) return errorResponse("unauthorized", "User not found", 401);

  const email = user.emailAddresses[0]?.emailAddress ?? "";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const stripe = getStripe();

  try {
    const customerId = await getOrCreateStripeCustomer(userId, email);
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${appUrl}/billing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe portal error:", err);
    return errorResponse("processing_failed", "Failed to open billing portal", 500);
  }
}
