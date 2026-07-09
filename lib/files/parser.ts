import "server-only";
import { MAX_FILE_SIZE_BYTES, ALLOWED_FILE_EXTENSIONS } from "@/lib/constants";
import { countWords } from "@/lib/utils";

export interface ParsedFile {
  text: string;
  wordCount: number;
}

class FileParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileParseError";
  }
}

async function parseTxt(buffer: Buffer): Promise<string> {
  return buffer.toString("utf-8");
}

async function parseMd(buffer: Buffer): Promise<string> {
  const { marked } = await import("marked");
  const html = await marked(buffer.toString("utf-8"));
  // Strip HTML tags to get plain text
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function parseDocx(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

async function parsePdf(buffer: Buffer): Promise<string> {
  const pdfParse = (await import("pdf-parse")) as any;
  const parse = pdfParse.default || pdfParse;
  const result = await parse(buffer);
  return result.text;
}

export async function parseFile(file: File): Promise<ParsedFile> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new FileParseError("File exceeds 5MB limit");
  }

  const ext = `.${file.name.split(".").pop()?.toLowerCase()}` as
    | ".txt"
    | ".md"
    | ".docx"
    | ".pdf";

  if (!ALLOWED_FILE_EXTENSIONS.includes(ext as typeof ALLOWED_FILE_EXTENSIONS[number])) {
    throw new FileParseError(`Unsupported file type: ${ext}. Allowed: .txt, .md, .docx, .pdf`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let text: string;

  switch (ext) {
    case ".txt":
      text = await parseTxt(buffer);
      break;
    case ".md":
      text = await parseMd(buffer);
      break;
    case ".docx":
      text = await parseDocx(buffer);
      break;
    case ".pdf":
      text = await parsePdf(buffer);
      break;
    default:
      throw new FileParseError(`Unsupported file type: ${ext}`);
  }

  if (!text.trim()) {
    throw new FileParseError("File appears to be empty or unreadable");
  }

  return {
    text: text.trim(),
    wordCount: countWords(text),
  };
}
