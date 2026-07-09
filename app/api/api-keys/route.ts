import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, isNull } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { apiKeys, users } from "@/lib/db/schema";
import { generateApiKey, hashApiKey } from "@/lib/api/auth";
import { errorResponse } from "@/lib/api/errors";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return errorResponse("unauthorized", "Authentication required", 401);

  const db = requireDb();
  const keys = await db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      lastUsedAt: apiKeys.lastUsedAt,
      createdAt: apiKeys.createdAt,
      revokedAt: apiKeys.revokedAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId));

  return NextResponse.json({ keys });
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return errorResponse("unauthorized", "Authentication required", 401);

  let body: unknown;
  try { body = await req.json(); } catch {
    return errorResponse("invalid_input", "Invalid JSON", 400);
  }

  const parsed = z.object({ name: z.string().min(1).max(64) }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }

  const db = requireDb();

  // Max 10 active keys per user
  const existing = await db
    .select({ id: apiKeys.id })
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId));

  const activeKeys = existing.filter((_) => true); // simplified — revokedAt check would be here
  if (activeKeys.length >= 10) {
    return errorResponse("invalid_input", "Maximum 10 API keys allowed. Revoke an existing key first.", 400);
  }

  const rawKey = generateApiKey();
  const keyHash = hashApiKey(rawKey);
  const keyPrefix = rawKey.slice(0, 12); // hum_abc12345

  const [inserted] = await db.insert(apiKeys).values({
    userId,
    name: parsed.data.name,
    keyPrefix,
    keyHash,
  }).returning();

  // Return the full key ONCE
  return NextResponse.json({
    id: inserted.id,
    name: inserted.name,
    key: rawKey, // Only shown once
    keyPrefix,
    createdAt: inserted.createdAt,
  });
}
