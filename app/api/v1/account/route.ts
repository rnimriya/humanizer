import { NextResponse } from "next/server";
import { validateApiKey } from "@/lib/api/auth";
import { errorResponse } from "@/lib/api/errors";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return errorResponse("unauthorized", "Missing Authorization header", 401);
  }

  const rawKey = authHeader.slice(7).trim();
  const keyUser = await validateApiKey(rawKey);

  if (!keyUser) {
    return errorResponse("unauthorized", "Invalid or revoked API key", 401);
  }

  const tierMap: Record<string, string> = {
    free: "explorer",
    starter: "builder",
    pro: "scale",
    ultra: "enterprise",
  };

  const tier = tierMap[keyUser.planId] ?? "explorer";

  const rateLimits: Record<string, number> = {
    explorer: 1,
    builder: 5,
    scale: 15,
    enterprise: 30,
  };

  return NextResponse.json({
    plan: keyUser.planId,
    tier,
    credits_remaining: keyUser.apiCreditsBalance,
    credits_used_total: 0, // Could join from DB — left as 0 for MVP
    rate_limit_per_second: rateLimits[tier] ?? 1,
    max_words_per_request: keyUser.maxWordsPerRequest,
  });
}
