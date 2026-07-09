import "server-only";
import { requireDb } from "@/lib/db";
import { users, plans, creditTransactions } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import type { PlanLimits } from "@/lib/humanize/pipeline";

const MS_PER_30_DAYS = 30 * 24 * 60 * 60 * 1000;

export async function getUserPlanLimits(userId: string): Promise<PlanLimits> {
  const db = requireDb();

  const rows = await db
    .select({
      planId: users.planId,
      wordsUsedThisPeriod: users.wordsUsedThisPeriod,
      periodStart: users.periodStart,
      monthlyWordLimit: plans.monthlyWordLimit,
      maxWordsPerRequest: plans.maxWordsPerRequest,
    })
    .from(users)
    .leftJoin(plans, eq(users.planId, plans.id))
    .where(eq(users.id, userId))
    .limit(1);

  if (!rows.length) {
    throw Object.assign(new Error("User not found"), { code: "unauthorized" });
  }

  const row = rows[0];
  const planId = row.planId ?? "free";

  // Check if period should reset (30 days from periodStart)
  const periodStart = row.periodStart;
  let wordsUsed = row.wordsUsedThisPeriod ?? 0;

  if (periodStart && Date.now() - new Date(periodStart).getTime() > MS_PER_30_DAYS) {
    // Reset period
    await db
      .update(users)
      .set({ wordsUsedThisPeriod: 0, periodStart: new Date(), updatedAt: new Date() })
      .where(eq(users.id, userId));
    wordsUsed = 0;
  }

  return {
    planId,
    monthlyWordLimit: row.monthlyWordLimit ?? 500,
    maxWordsPerRequest: row.maxWordsPerRequest ?? 100,
    wordsUsedThisPeriod: wordsUsed,
    periodStart: periodStart ? new Date(periodStart) : null,
  };
}

export async function deductWordUsage(
  userId: string,
  wordCount: number
): Promise<void> {
  const db = requireDb();

  await db
    .update(users)
    .set({
      wordsUsedThisPeriod: sql`${users.wordsUsedThisPeriod} + ${wordCount}`,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function deductApiCredits(
  userId: string,
  wordCount: number,
  jobId: string,
  isPremium: boolean
): Promise<void> {
  const db = requireDb();
  const amount = isPremium ? wordCount * 2 : wordCount;

  await Promise.all([
    db
      .update(users)
      .set({
        apiCreditsBalance: sql`${users.apiCreditsBalance} - ${amount}`,
        apiCreditsUsedTotal: sql`${users.apiCreditsUsedTotal} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId)),
    db.insert(creditTransactions).values({
      userId,
      amount: -amount,
      source: "usage",
      referenceId: jobId,
      description: `API usage: ${wordCount} words${isPremium ? " (premium 2x)" : ""}`,
    }),
  ]);
}

export async function getApiCreditBalance(userId: string): Promise<number> {
  const db = requireDb();
  const rows = await db
    .select({ bal: users.apiCreditsBalance })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return rows[0]?.bal ?? 0;
}

export async function resetPeriodUsage(userId: string): Promise<void> {
  const db = requireDb();
  await db
    .update(users)
    .set({ wordsUsedThisPeriod: 0, periodStart: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId));
}
