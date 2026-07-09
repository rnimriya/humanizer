import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { parseFile } from "@/lib/files/parser";
import { errorResponse } from "@/lib/api/errors";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return errorResponse("unauthorized", "Authentication required", 401);
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return errorResponse("invalid_input", "No file provided", 400);
  }

  try {
    const { text, wordCount } = await parseFile(file);
    return NextResponse.json({ text, wordCount });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to parse file";
    return errorResponse("invalid_input", msg, 400);
  }
}
