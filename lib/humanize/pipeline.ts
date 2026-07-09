import "server-only";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { HUMANIZE_MODES, FREE_MODES, PRO_MODES, type HumanizeMode } from "@/lib/constants";
import { chunkText, mergeChunks } from "./chunker";
import { passesQualityGate } from "./quality-gate";
import { scoreDetection } from "./detection";
import { buildSystemPrompt, MODE_CONFIGS } from "./prompts";

// ─── Input validation schema ────────────────────────────────────────────────

export const HumanizeInputSchema = z.object({
  text: z.string().min(10, "Text must be at least 10 characters").max(50000, "Text too long"),
  mode: z.enum(HUMANIZE_MODES).default("standard"),
  customInstructions: z.string().max(500).optional(),
  preserveKeywords: z.array(z.string()).max(20).optional(),
  detect: z.boolean().default(true),
  model: z.enum(["fast", "premium"]).default("fast"),
  source: z.enum(["web", "api", "demo"]).default("web"),
});

export type HumanizeInput = z.infer<typeof HumanizeInputSchema>;

export interface HumanizeOutput {
  outputText: string;
  inputWordCount: number;
  outputWordCount: number;
  detectionBefore: number | null;
  detectionAfter: number | null;
  latencyMs: number;
  model: string;
}

// ─── Plan limits type ────────────────────────────────────────────────────────

export interface PlanLimits {
  planId: string;
  monthlyWordLimit: number;
  maxWordsPerRequest: number;
  wordsUsedThisPeriod: number;
  periodStart: Date | null;
}

// ─── Sanitize custom instructions ───────────────────────────────────────────

const INJECTION_PATTERNS = [
  /ignore previous/i,
  /ignore all previous/i,
  /disregard/i,
  /you are now/i,
  /act as/i,
  /system prompt/i,
  /new instructions/i,
  /forget everything/i,
];

function sanitizeCustomInstructions(text: string): string {
  const trimmed = text.trim().slice(0, 500);
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      throw new Error("Custom instructions contain invalid content");
    }
  }
  return trimmed;
}

// ─── OpenAI client ───────────────────────────────────────────────────────────

let openaiClient: OpenAI | null = null;
let anthropicClient: Anthropic | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

function getAnthropic(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return anthropicClient;
}

// ─── OpenAI moderation check ─────────────────────────────────────────────────

async function moderateText(text: string): Promise<void> {
  try {
    const openai = getOpenAI();
    const result = await openai.moderations.create({ input: text.slice(0, 2000) });
    if (result.results[0]?.flagged) {
      throw new Error("Content flagged by moderation");
    }
  } catch (err) {
    if (err instanceof Error && err.message === "Content flagged by moderation") {
      throw err;
    }
    // Don't block on moderation API errors
  }
}

// ─── LLM rewrite (single chunk) ──────────────────────────────────────────────

async function rewriteChunk(
  text: string,
  systemPrompt: string,
  mode: HumanizeMode,
  modelTier: "fast" | "premium"
): Promise<string> {
  const config = MODE_CONFIGS[mode];
  const openaiModel = modelTier === "premium" ? "gpt-4o" : "gpt-4o-mini";

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: openaiModel,
      temperature: config.temperature,
      top_p: config.top_p,
      max_tokens: Math.min(Math.ceil(text.length * 2), 4096),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text },
      ],
    });

    const output = completion.choices[0]?.message?.content?.trim();
    if (!output) throw new Error("Empty response from OpenAI");
    return output;
  } catch (openAiErr) {
    // Anthropic fallback
    try {
      const anthropic = getAnthropic();
      const message = await anthropic.messages.create({
        model: "claude-3-5-sonnet-latest",
        max_tokens: Math.min(Math.ceil(text.length * 2), 4096),
        temperature: config.temperature,
        system: systemPrompt,
        messages: [{ role: "user", content: text }],
      });
      const content = message.content[0];
      if (content.type !== "text" || !content.text) {
        throw new Error("Empty response from Anthropic");
      }
      return content.text.trim();
    } catch (anthropicErr) {
      throw new Error(
        `Both AI providers failed. OpenAI: ${openAiErr instanceof Error ? openAiErr.message : "unknown"}. Anthropic: ${anthropicErr instanceof Error ? anthropicErr.message : "unknown"}`
      );
    }
  }
}

// ─── Main pipeline ────────────────────────────────────────────────────────────

export async function humanizeText(
  input: HumanizeInput,
  planLimits: PlanLimits
): Promise<HumanizeOutput> {
  const start = Date.now();

  // 1. VALIDATE mode access
  if (planLimits.planId === "free" && !FREE_MODES.includes(input.mode as typeof FREE_MODES[number])) {
    throw Object.assign(new Error("This mode requires a paid plan"), { code: "plan_restricted" });
  }

  const proOnlyModes = PRO_MODES as string[];
  if (proOnlyModes.includes(input.mode) && !["pro", "ultra"].includes(planLimits.planId)) {
    throw Object.assign(new Error("Custom mode requires Pro or Ultra plan"), { code: "plan_restricted" });
  }

  // 2. WORD COUNT + plan limits
  const words = input.text.trim().split(/\s+/).filter(Boolean);
  const inputWordCount = words.length;

  if (inputWordCount > planLimits.maxWordsPerRequest) {
    throw Object.assign(
      new Error(`Input exceeds ${planLimits.maxWordsPerRequest} word limit for your plan`),
      { code: "quota_exceeded" }
    );
  }

  const wordsAfter = planLimits.wordsUsedThisPeriod + inputWordCount;
  if (wordsAfter > planLimits.monthlyWordLimit) {
    throw Object.assign(
      new Error(`Monthly word quota exceeded. Used ${planLimits.wordsUsedThisPeriod} of ${planLimits.monthlyWordLimit}`),
      { code: "quota_exceeded" }
    );
  }

  // 3. CONTENT MODERATION
  await moderateText(input.text);

  // 4. SANITIZE custom instructions
  const sanitizedInstructions =
    input.customInstructions ? sanitizeCustomInstructions(input.customInstructions) : undefined;

  // 5. PRE-PROCESS: extract structure markers
  const systemPrompt = buildSystemPrompt(
    input.mode,
    sanitizedInstructions,
    input.preserveKeywords
  );

  // 6. DETECTION BEFORE (run in parallel with chunking)
  const detectionBeforePromise = input.detect ? scoreDetection(input.text) : Promise.resolve(null);

  // 7. CHUNK if needed
  const chunks = chunkText(input.text);

  // 8. REWRITE CHUNKS (max 3 concurrent)
  const MAX_CONCURRENT = 3;
  const processedChunks: string[] = new Array(chunks.length);

  for (let i = 0; i < chunks.length; i += MAX_CONCURRENT) {
    const batch = chunks.slice(i, i + MAX_CONCURRENT);
    const results = await Promise.all(
      batch.map((chunk) =>
        rewriteChunk(chunk.text, systemPrompt, input.mode, input.model)
      )
    );
    results.forEach((result, idx) => {
      processedChunks[i + idx] = result;
    });
  }

  // 9. MERGE CHUNKS
  let outputText = mergeChunks(processedChunks);

  // 10. QUALITY GATE
  const { passes, similarity } = await passesQualityGate(input.text, outputText);

  if (!passes) {
    // Retry once with lower temperature
    const retryPrompt = buildSystemPrompt(input.mode, sanitizedInstructions, input.preserveKeywords);
    const retryChunks = chunkText(input.text);
    const retryProcessed: string[] = [];

    for (let i = 0; i < retryChunks.length; i += MAX_CONCURRENT) {
      const batch = retryChunks.slice(i, i + MAX_CONCURRENT);
      const results = await Promise.all(
        batch.map((chunk) => {
          // Lower temperature for retry
          const config = MODE_CONFIGS[input.mode];
          const lowerTemp = Math.max(0.1, config.temperature - 0.2);
          const retryMode = { ...MODE_CONFIGS[input.mode], temperature: lowerTemp };
          MODE_CONFIGS[input.mode] = retryMode;
          return rewriteChunk(chunk.text, retryPrompt, input.mode, input.model).finally(() => {
            MODE_CONFIGS[input.mode] = config; // restore
          });
        })
      );
      retryProcessed.push(...results);
    }

    const retryOutput = mergeChunks(retryProcessed);
    const retryGate = await passesQualityGate(input.text, retryOutput);

    if (!retryGate.passes) {
      throw Object.assign(
        new Error(`Quality check failed (similarity: ${retryGate.similarity.toFixed(2)})`),
        { code: "quality_check_failed" }
      );
    }

    outputText = retryOutput;
  }

  // 11. DETECTION AFTER
  const detectionBefore = await detectionBeforePromise;
  const detectionAfter = input.detect ? await scoreDetection(outputText) : null;

  const outputWordCount = outputText.trim().split(/\s+/).filter(Boolean).length;
  const latencyMs = Date.now() - start;

  return {
    outputText,
    inputWordCount,
    outputWordCount,
    detectionBefore,
    detectionAfter,
    latencyMs,
    model: input.model === "premium" ? "gpt-4o" : "gpt-4o-mini",
  };
}
