import { NextResponse } from "next/server";
import { rateLimitDemo } from "@/lib/api/rate-limit";
import { errorResponse, mapErrorToResponse } from "@/lib/api/errors";
import { buildSystemPrompt, MODE_CONFIGS } from "@/lib/humanize/prompts";
import OpenAI from "openai";

export const maxDuration = 30;

export async function POST(req: Request) {
  if (process.env.ENABLE_DEMO_ROUTE !== "true") {
    return errorResponse("unauthorized", "Demo route disabled", 403);
  }

  // 1. IP Rate Limiting
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = await rateLimitDemo(ip);
  if (!rl.allowed) {
    return errorResponse("rate_limited", "Rate limit exceeded (3 per hour for demo)", 429);
  }

  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return errorResponse("invalid_input", "Invalid JSON", 400);
    }
    
    const { text, hcaptchaToken } = body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return errorResponse("invalid_input", "Text is required", 400);
    }
    
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount > 80) {
      return errorResponse("quota_exceeded", "Demo limited to 80 words maximum", 402);
    }

    if (!hcaptchaToken) {
      return errorResponse("unauthorized", "Captcha verification required", 401);
    }

    // 2. hCaptcha Verification
    const secret = process.env.HCAPTCHA_SECRET;
    if (secret) {
      const verifyRes = await fetch("https://hcaptcha.com/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `response=${hcaptchaToken}&secret=${secret}`,
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        return errorResponse("unauthorized", "Invalid captcha token", 401);
      }
    }

    // 3. Humanize directly using OpenAI (no DB persistence, standard mode only)
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const systemPrompt = buildSystemPrompt("standard");
    
    // Quick moderation check
    const mod = await openai.moderations.create({ input: text.slice(0, 500) });
    if (mod.results[0]?.flagged) {
      return errorResponse("moderation_failed", "Content flagged by moderation", 400);
    }

    const config = MODE_CONFIGS["standard"];
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: config.temperature,
      top_p: config.top_p,
      max_tokens: Math.min(Math.ceil(text.length * 2), 1000),
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ]
    });

    const outputText = completion.choices[0]?.message?.content?.trim();
    if (!outputText) throw new Error("Empty response from AI");
    
    const outputWordCount = outputText.trim().split(/\s+/).filter(Boolean).length;

    return NextResponse.json({
      output_text: outputText,
      input_word_count: wordCount,
      output_word_count: outputWordCount,
      model: "gpt-4o-mini"
    });
  } catch (err) {
    return mapErrorToResponse(err);
  }
}
