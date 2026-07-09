import { NextResponse } from "next/server";
import { z } from "zod";
import { HUMANIZE_MODES } from "@/lib/constants";
import { validateApiKey } from "@/lib/api/auth";
import { rateLimitApiKey } from "@/lib/api/rate-limit";
import { humanizeText, HumanizeInputSchema } from "@/lib/humanize/pipeline";
import { deductApiCredits } from "@/lib/usage/meter";
import { requireDb } from "@/lib/db";
import { humanizationJobs } from "@/lib/db/schema";
import { errorResponse, mapErrorToResponse } from "@/lib/api/errors";
import { eq } from "drizzle-orm";
import type { PlanLimits } from "@/lib/humanize/pipeline";

export const maxDuration = 60;

// v1 API uses snake_case request fields
const V1RequestSchema = z.object({
  text: z.string().min(10).max(50000),
  mode: z.enum(HUMANIZE_MODES).default("standard"),
  custom_instructions: z.string().max(500).optional(),
  preserve_keywords: z.array(z.string()).max(20).optional(),
  detect: z.boolean().default(true),
  model: z.enum(["fast", "premium"]).default("fast"),
});

function getApiTier(creditsUsed: number): "explorer" | "builder" | "scale" | "enterprise" {
  if (creditsUsed >= 1_000_000) return "enterprise";
  if (creditsUsed >= 200_000) return "scale";
  if (creditsUsed >= 50_000) return "builder";
  return "explorer";
}

export async function POST(req: Request) {
  // Auth via Bearer token
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return errorResponse("unauthorized", "Missing or invalid Authorization header. Use: Bearer hum_xxxxx", 401);
  }

  const rawKey = authHeader.slice(7).trim();
  const keyUser = await validateApiKey(rawKey);

  if (!keyUser) {
    return errorResponse("unauthorized", "Invalid or revoked API key", 401);
  }

  if (keyUser.isSuspended) {
    return errorResponse("unauthorized", "Account suspended", 403);
  }

  // Rate limiting
  const tier = getApiTier(0); // simplified; could pass total credits used
  const rl = await rateLimitApiKey(keyUser.keyId, tier);

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "rate_limited", message: "Rate limit exceeded", retry_after: rl.resetAt },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(rl.resetAt),
        },
      }
    );
  }

  // Check API credits
  if (keyUser.apiCreditsBalance <= 0) {
    return errorResponse("quota_exceeded", "Insufficient API credits. Purchase more at /billing", 402);
  }

  // Validate request
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return errorResponse("invalid_input", "Invalid JSON body", 400);
  }

  const parsed = V1RequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", message: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const v1 = parsed.data;
  const input = HumanizeInputSchema.parse({
    text: v1.text,
    mode: v1.mode,
    customInstructions: v1.custom_instructions,
    preserveKeywords: v1.preserve_keywords,
    detect: v1.detect,
    model: v1.model,
    source: "api",
  });

  const planLimits: PlanLimits = {
    planId: keyUser.planId,
    monthlyWordLimit: keyUser.monthlyWordLimit,
    maxWordsPerRequest: keyUser.maxWordsPerRequest,
    wordsUsedThisPeriod: keyUser.wordsUsedThisPeriod,
    periodStart: null,
  };

  // Check credits cover the input
  const inputWordCount = input.text.trim().split(/\s+/).filter(Boolean).length;
  const creditCost = input.model === "premium" ? inputWordCount * 2 : inputWordCount;
  if (keyUser.apiCreditsBalance < creditCost) {
    return errorResponse("quota_exceeded", `Insufficient credits. Need ${creditCost}, have ${keyUser.apiCreditsBalance}`, 402);
  }

  const db = requireDb();
  const jobId = crypto.randomUUID();

  await db.insert(humanizationJobs).values({
    id: jobId,
    userId: keyUser.userId,
    inputText: input.text,
    mode: input.mode,
    customInstructions: input.customInstructions ?? null,
    preserveKeywords: input.preserveKeywords ?? null,
    model: input.model,
    inputWordCount,
    status: "processing",
    source: "api",
  });

  try {
    const result = await humanizeText(input, planLimits);

    await deductApiCredits(keyUser.userId, result.inputWordCount, jobId, input.model === "premium");

    await db
      .update(humanizationJobs)
      .set({
        outputText: result.outputText,
        outputWordCount: result.outputWordCount,
        detectionBefore: result.detectionBefore,
        detectionAfter: result.detectionAfter,
        status: "completed",
        latencyMs: result.latencyMs,
        model: result.model,
      })
      .where(eq(humanizationJobs.id, jobId));

    return NextResponse.json({
      id: jobId,
      output_text: result.outputText,
      input_word_count: result.inputWordCount,
      output_word_count: result.outputWordCount,
      detection_before: result.detectionBefore,
      detection_after: result.detectionAfter,
      latency_ms: result.latencyMs,
      model: result.model,
      credits_used: input.model === "premium" ? result.inputWordCount * 2 : result.inputWordCount,
    });
  } catch (err) {
    await db
      .update(humanizationJobs)
      .set({ status: "failed", errorMessage: err instanceof Error ? err.message : "Unknown" })
      .where(eq(humanizationJobs.id, jobId));

    return mapErrorToResponse(err);
  }
}
