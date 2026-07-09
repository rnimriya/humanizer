import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { requireDb } from "@/lib/db";
import { users, plans } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = requireDb();

  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  if (!user || user.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const userData = user[0];

  const plan = await db
    .select()
    .from(plans)
    .where(eq(plans.id, userData.planId || "free"))
    .limit(1);

  const planData = plan[0];

  return NextResponse.json({
    wordsUsed: userData.wordsUsedThisPeriod,
    monthlyLimit: planData?.monthlyWordLimit || 500,
    planName: planData?.name || "Free",
    apiCredits: userData.apiCreditsBalance,
  });
}
