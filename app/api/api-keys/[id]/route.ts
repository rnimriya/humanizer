import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { requireDb } from "@/lib/db";
import { apiKeys } from "@/lib/db/schema";
import { errorResponse } from "@/lib/api/errors";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return errorResponse("unauthorized", "Authentication required", 401);

  const { id } = await params;
  const db = requireDb();

  const [updated] = await db
    .update(apiKeys)
    .set({ revokedAt: new Date() })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)))
    .returning({ id: apiKeys.id });

  if (!updated) {
    return errorResponse("not_found", "API key not found", 404);
  }

  return NextResponse.json({ success: true });
}
