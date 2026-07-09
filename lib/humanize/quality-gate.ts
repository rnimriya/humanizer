import "server-only";
import OpenAI from "openai";
import { QUALITY_SIMILARITY_THRESHOLD } from "@/lib/constants";

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function getEmbedding(text: string): Promise<number[]> {
  const openai = getOpenAI();
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text.slice(0, 8000), // model token limit
  });
  return response.data[0].embedding;
}

/**
 * Check semantic similarity between input and output.
 * Returns true if similarity meets threshold, false otherwise.
 */
export async function passesQualityGate(
  input: string,
  output: string
): Promise<{ passes: boolean; similarity: number }> {
  try {
    const [inputEmbed, outputEmbed] = await Promise.all([
      getEmbedding(input),
      getEmbedding(output),
    ]);

    const similarity = cosineSimilarity(inputEmbed, outputEmbed);
    return {
      passes: similarity >= QUALITY_SIMILARITY_THRESHOLD,
      similarity,
    };
  } catch {
    // On embedding failure, pass through (don't block on infra errors)
    return { passes: true, similarity: 1.0 };
  }
}
