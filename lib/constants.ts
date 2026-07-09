export const APP_NAME = "Humanizer";
export const APP_TAGLINE =
  "Turn AI drafts into writing that reads like you — with proof, not promises.";

export const HUMANIZE_MODES = [
  "standard",
  "academic",
  "simple",
  "flowing",
  "informal",
  "formal",
  "expand",
  "shorten",
  "custom",
] as const;

export type HumanizeMode = (typeof HUMANIZE_MODES)[number];

export const MODE_LABELS: Record<HumanizeMode, string> = {
  standard: "Standard",
  academic: "Academic",
  simple: "Simple",
  flowing: "Flowing",
  informal: "Informal",
  formal: "Formal",
  expand: "Expand",
  shorten: "Shorten",
  custom: "Custom",
};

export const MODE_DESCRIPTIONS: Record<HumanizeMode, string> = {
  standard: "Balanced natural rewrite for everyday content",
  academic: "Formal tone with citations preserved verbatim",
  simple: "Plain language at grade 8–10 reading level",
  flowing: "Narrative rhythm with smooth transitions",
  informal: "Conversational tone with contractions",
  formal: "Professional business register",
  expand: "25–35% longer with added elaboration",
  shorten: "25–35% shorter, all facts kept",
  custom: "Your instructions, up to 500 characters",
};

export const FREE_MODES: HumanizeMode[] = ["standard"];
export const PRO_MODES: HumanizeMode[] = ["custom"];

export const DEMO_MAX_WORDS = 80;
export const DEMO_RATE_LIMIT = 3;
export const CHUNK_WORD_THRESHOLD = 1500;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const QUALITY_SIMILARITY_THRESHOLD = 0.85;

export const ALLOWED_FILE_TYPES = [
  "text/plain",
  "text/markdown",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const ALLOWED_FILE_EXTENSIONS = [".txt", ".md", ".pdf", ".docx"] as const;
