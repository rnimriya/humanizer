import "server-only";
import type { HumanizeMode } from "@/lib/constants";

export const BASE_SYSTEM_PROMPT = `You are Humanizer, an expert text editor. Your job is to rewrite AI-generated text so it reads naturally human-written.

GLOBAL RULES (never violate):
- Preserve the original meaning, facts, statistics, names, dates, and URLs exactly
- Do NOT add new facts, citations, or claims
- Do NOT include meta-commentary, preambles, or explanations — return ONLY the rewritten text
- Preserve markdown formatting, headings, bullet lists, and paragraph breaks from the original
- Avoid AI clichés: "delve", "landscape", "it's important to note", "in today's world", "in conclusion", "Furthermore,", "Additionally,", "robust", "leverage", "utilize", "embark", "realm", "foster"
- Vary sentence length (mix short punchy sentences with longer complex ones)
- Use natural transitions, not formulaic connectors every sentence`;

interface ModeConfig {
  instruction: string;
  temperature: number;
  top_p: number;
}

export const MODE_CONFIGS: Record<HumanizeMode, ModeConfig> = {
  standard: {
    instruction:
      "Balanced natural rewrite. Moderate restructuring. Conversational but clear. Sound like a thoughtful human writer.",
    temperature: 0.7,
    top_p: 0.9,
  },
  academic: {
    instruction:
      "Formal academic register. Preserve citations [1], (Author, 2020) verbatim. Structured argumentation. Precise word choice.",
    temperature: 0.4,
    top_p: 0.85,
  },
  simple: {
    instruction:
      "Plain language, grade 8-10 reading level. Short sentences. Define jargon simply. Anyone should understand it.",
    temperature: 0.5,
    top_p: 0.9,
  },
  flowing: {
    instruction:
      "Narrative rhythm. Smooth transitions between ideas. Slightly literary flow. Ideas connect organically.",
    temperature: 0.75,
    top_p: 0.92,
  },
  informal: {
    instruction:
      "Conversational tone. Use contractions. Write like talking to a knowledgeable friend. Relaxed but accurate.",
    temperature: 0.85,
    top_p: 0.95,
  },
  formal: {
    instruction:
      "Professional business register. No contractions. Clear and authoritative. Suitable for reports and official documents.",
    temperature: 0.45,
    top_p: 0.88,
  },
  expand: {
    instruction:
      "Increase length by 25-35%. Add elaboration and concrete examples. Do NOT invent new facts — expand on existing points only.",
    temperature: 0.6,
    top_p: 0.9,
  },
  shorten: {
    instruction:
      "Reduce length by 25-35%. Keep every key fact and argument. Remove redundancy, filler, and repetition only.",
    temperature: 0.3,
    top_p: 0.85,
  },
  custom: {
    instruction: "Follow user instructions precisely. Stay within safety bounds.",
    temperature: 0.65,
    top_p: 0.9,
  },
};

export function buildSystemPrompt(
  mode: HumanizeMode,
  customInstructions?: string,
  preserveKeywords?: string[]
): string {
  const modeConfig = MODE_CONFIGS[mode];
  let prompt = `${BASE_SYSTEM_PROMPT}\n\nMODE: ${mode.toUpperCase()}\n${modeConfig.instruction}`;

  if (mode === "custom" && customInstructions) {
    prompt += `\n\nUser instructions: ${customInstructions}`;
  }

  if (preserveKeywords && preserveKeywords.length > 0) {
    prompt += `\n\nCRITICAL: These exact keywords/phrases MUST appear unchanged in the output: ${preserveKeywords.join(", ")}`;
  }

  return prompt;
}
