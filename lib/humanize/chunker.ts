import "server-only";
import { countWords } from "@/lib/utils";
import { CHUNK_WORD_THRESHOLD } from "@/lib/constants";

const CHUNK_MAX_WORDS = 1200;
const CHUNK_OVERLAP_WORDS = 100;

export interface TextChunk {
  text: string;
  index: number;
  isLast: boolean;
}

/**
 * Split text into overlapping chunks by paragraph boundaries.
 * Only chunks if wordCount > CHUNK_WORD_THRESHOLD.
 */
export function chunkText(text: string): TextChunk[] {
  const wordCount = countWords(text);

  if (wordCount <= CHUNK_WORD_THRESHOLD) {
    return [{ text, index: 0, isLast: true }];
  }

  // Split into paragraphs
  const paragraphs = text.split(/\n\n+/);
  const chunks: string[] = [];
  let currentChunk: string[] = [];
  let currentWordCount = 0;

  for (const para of paragraphs) {
    const paraWords = countWords(para);

    if (currentWordCount + paraWords > CHUNK_MAX_WORDS && currentChunk.length > 0) {
      chunks.push(currentChunk.join("\n\n"));

      // Overlap: keep last N words worth of paragraphs
      const overlapParas: string[] = [];
      let overlapCount = 0;
      for (let i = currentChunk.length - 1; i >= 0; i--) {
        const w = countWords(currentChunk[i]);
        if (overlapCount + w <= CHUNK_OVERLAP_WORDS) {
          overlapParas.unshift(currentChunk[i]);
          overlapCount += w;
        } else {
          break;
        }
      }

      currentChunk = [...overlapParas];
      currentWordCount = overlapCount;
    }

    currentChunk.push(para);
    currentWordCount += paraWords;
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join("\n\n"));
  }

  return chunks.map((text, index) => ({
    text,
    index,
    isLast: index === chunks.length - 1,
  }));
}

/**
 * Merge processed chunks back into a single text, removing overlap duplicates.
 */
export function mergeChunks(chunks: string[]): string {
  if (chunks.length === 1) return chunks[0];

  // Simple merge: join with double newline, dedup consecutive identical paragraphs
  const allParas: string[] = [];
  const seenParas = new Set<string>();

  for (const chunk of chunks) {
    const paras = chunk.split(/\n\n+/);
    for (const para of paras) {
      const trimmed = para.trim();
      if (trimmed && !seenParas.has(trimmed)) {
        allParas.push(trimmed);
        seenParas.add(trimmed);
      }
    }
  }

  return allParas.join("\n\n");
}
