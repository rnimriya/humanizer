import { NextResponse } from "next/server";

export type ErrorCode =
  | "invalid_input"
  | "quota_exceeded"
  | "unauthorized"
  | "rate_limited"
  | "moderation_failed"
  | "quality_check_failed"
  | "processing_failed"
  | "plan_restricted"
  | "not_found";

export function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
  details?: Record<string, unknown>
) {
  return NextResponse.json(
    { error: code, message, ...(details ? { details } : {}) },
    { status }
  );
}

export function mapErrorToResponse(err: unknown) {
  if (err instanceof Error) {
    const code = (err as Error & { code?: string }).code;

    if (code === "quota_exceeded") {
      return errorResponse("quota_exceeded", err.message, 402, {
        upgrade_url: "/pricing",
      });
    }
    if (code === "plan_restricted") {
      return errorResponse("plan_restricted", err.message, 402, {
        upgrade_url: "/pricing",
      });
    }
    if (code === "quality_check_failed") {
      return errorResponse("quality_check_failed", err.message, 422);
    }
    if (err.message.includes("flagged by moderation")) {
      return errorResponse("moderation_failed", "Content was flagged by moderation", 422);
    }
    if (err.message.includes("Custom instructions contain invalid")) {
      return errorResponse("invalid_input", err.message, 400);
    }
  }

  console.error("Unhandled pipeline error:", err);
  return errorResponse("processing_failed", "Processing failed. Please try again.", 503);
}
