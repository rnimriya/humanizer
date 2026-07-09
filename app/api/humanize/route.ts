import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { humanizeText, HumanizeInputSchema } from "@/lib/humanize/pipeline";
import { getUserPlanLimits, deductWordUsage } from "@/lib/usage/meter";
import { requireDb } from "@/lib/db";
import { humanizationJobs } from "@/lib/db/schema";
import { errorResponse, mapErrorToResponse } from "@/lib/api/errors";

export const maxDuration = 60; // Vercel max

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return errorResponse("unauthorized", "Authentication required", 401);
  }

  // Parse + validate body
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return errorResponse("invalid_input", "Invalid JSON body", 400);
  }

  const parseResult = HumanizeInputSchema.safeParse({
    ...(rawBody as object),
    source: "web",
  });

  if (!parseResult.success) {
    return NextResponse.json(
      {
        error: "invalid_input",
        message: "Validation failed",
        details: parseResult.error.flatten(),
      },
      { status: 400 }
    );
  }

  const input = parseResult.data;
  const db = requireDb();
  const jobId = crypto.randomUUID();
  const rawWordCount = input.text.trim().split(/\s+/).filter(Boolean).length;

  // Create pending job
  await db.insert(humanizationJobs).values({
    id: jobId,
    userId,
    inputText: input.text,
    mode: input.mode,
    customInstructions: input.customInstructions ?? null,
    preserveKeywords: input.preserveKeywords ?? null,
    model: input.model,
    inputWordCount: rawWordCount,
    status: "processing",
    source: "web",
  });

  try {
    const planLimits = await getUserPlanLimits(userId);
    const result = await humanizeText(input, planLimits);

    await deductWordUsage(userId, result.inputWordCount);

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
      job_id: jobId,
      output_text: result.outputText,
      input_word_count: result.inputWordCount,
      output_word_count: result.outputWordCount,
      detection_before: result.detectionBefore,
      detection_after: result.detectionAfter,
      latency_ms: result.latencyMs,
      model: result.model,
    });
  } catch (err) {
    await db
      .update(humanizationJobs)
      .set({
        status: "failed",
        errorMessage: err instanceof Error ? err.message : "Unknown error",
      })
      .where(eq(humanizationJobs.id, jobId));

    return mapErrorToResponse(err);
  }
}
