import "server-only";
import { createHash } from "crypto";
import { requireDb } from "@/lib/db";
import { apiKeys, users, plans } from "@/lib/db/schema";
import { eq, isNull } from "drizzle-orm";

const PEPPER = process.env.API_KEY_PEPPER ?? "default_pepper_change_in_production";

export function hashApiKey(key: string): string {
  return createHash("sha256").update(key + PEPPER).digest("hex");
}

export function generateApiKey(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `hum_${hex}`;
}

export interface ApiKeyUser {
  userId: string;
  keyId: string;
  planId: string;
  monthlyWordLimit: number;
  maxWordsPerRequest: number;
  wordsUsedThisPeriod: number;
  apiCreditsBalance: number;
  isSuspended: boolean;
}

/**
 * Validate a Bearer API key and return the associated user.
 */
export async function validateApiKey(rawKey: string): Promise<ApiKeyUser | null> {
  if (!rawKey.startsWith("hum_") || rawKey.length !== 36) {
    return null;
  }

  const keyHash = hashApiKey(rawKey);
  const db = requireDb();

  const rows = await db
    .select({
      keyId: apiKeys.id,
      userId: apiKeys.userId,
      revokedAt: apiKeys.revokedAt,
      planId: users.planId,
      monthlyWordLimit: plans.monthlyWordLimit,
      maxWordsPerRequest: plans.maxWordsPerRequest,
      wordsUsedThisPeriod: users.wordsUsedThisPeriod,
      apiCreditsBalance: users.apiCreditsBalance,
      isSuspended: users.isSuspended,
    })
    .from(apiKeys)
    .innerJoin(users, eq(apiKeys.userId, users.id))
    .leftJoin(plans, eq(users.planId, plans.id))
    .where(eq(apiKeys.keyHash, keyHash))
    .limit(1);

  if (!rows.length) return null;

  const row = rows[0];
  if (row.revokedAt !== null) return null;

  // Update last used timestamp (fire-and-forget)
  db.update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, row.keyId))
    .catch(() => {});

  return {
    userId: row.userId,
    keyId: row.keyId,
    planId: row.planId ?? "free",
    monthlyWordLimit: row.monthlyWordLimit ?? 500,
    maxWordsPerRequest: row.maxWordsPerRequest ?? 100,
    wordsUsedThisPeriod: row.wordsUsedThisPeriod ?? 0,
    apiCreditsBalance: row.apiCreditsBalance ?? 0,
    isSuspended: row.isSuspended ?? false,
  };
}
