import "server-only";
import { createHash } from "crypto";
import OpenAI from "openai";

const DETECTION_PROMPT = `Analyze the following text and estimate the probability (0.0 to 1.0) that it was written by a human (not AI).

Consider: sentence length variation (burstiness), vocabulary diversity, personal voice, irregular phrasing, emotional specificity, use of colloquial expressions, and absence of AI patterns like formulaic transitions and clichés.

Return ONLY valid JSON with no other text: {"human_score": 0.XX, "confidence": "low"}
The human_score must be between 0.0 (definitely AI) and 1.0 (definitely human).`;

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

// Simple in-memory cache for detection results (production should use Redis)
const detectionCache = new Map<string, number>();

function hashText(text: string): string {
  return createHash("sha256").update(text.slice(0, 2000)).digest("hex");
}

/**
 * Score text: returns human_score 0.0-1.0
 * Cached by text hash to avoid redundant LLM calls.
 */
export async function scoreDetection(text: string): Promise<number> {
  const hash = hashText(text);

  const cached = detectionCache.get(hash);
  if (cached !== undefined) return cached;

  try {
    const openai = getOpenAI();

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      max_tokens: 64,
      messages: [
        { role: "system", content: DETECTION_PROMPT },
        {
          role: "user",
          content: `Text to analyze:\n\n${text.slice(0, 3000)}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as { human_score?: number };
    const score = Math.max(0, Math.min(1, parsed.human_score ?? 0.5));

    // Cache with TTL simulation (just store in memory for MVP)
    detectionCache.set(hash, score);
    if (detectionCache.size > 500) {
      // Evict oldest 100
      const keys = [...detectionCache.keys()].slice(0, 100);
      keys.forEach((k) => detectionCache.delete(k));
    }

    return score;
  } catch {
    // Return neutral score on error to not block the pipeline
    return 0.5;
  }
}
