import "server-only";
import { Redis } from "@upstash/redis";

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL ?? "",
      token: process.env.UPSTASH_REDIS_REST_TOKEN ?? "",
    });
  }
  return redis;
}

interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

/**
 * Token bucket rate limiter using Upstash Redis.
 * key: unique identifier (userId, IP, etc.)
 * limit: max requests per window
 * windowSeconds: time window in seconds
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  try {
    const r = getRedis();
    const now = Date.now();
    const windowKey = `rl:${key}:${Math.floor(now / (windowSeconds * 1000))}`;

    const [count] = await r
      .pipeline()
      .incr(windowKey)
      .expire(windowKey, windowSeconds)
      .exec() as [number, unknown];

    const resetAt = (Math.floor(now / (windowSeconds * 1000)) + 1) * (windowSeconds * 1000);
    const allowed = count <= limit;

    return {
      allowed,
      limit,
      remaining: Math.max(0, limit - count),
      resetAt,
    };
  } catch {
    // If Redis unavailable, allow through
    return { allowed: true, limit, remaining: limit, resetAt: Date.now() + windowSeconds * 1000 };
  }
}

/** Rate limit demo endpoint: 3 per hour per IP */
export async function rateLimitDemo(ip: string): Promise<RateLimitResult> {
  return rateLimit(`demo:${ip}`, 3, 3600);
}

/** Rate limit API key endpoint based on usage tier */
export async function rateLimitApiKey(
  keyId: string,
  tier: "explorer" | "builder" | "scale" | "enterprise"
): Promise<RateLimitResult> {
  const tierLimits: Record<typeof tier, number> = {
    explorer: 1,
    builder: 5,
    scale: 15,
    enterprise: 30,
  };
  const limit = tierLimits[tier];
  return rateLimit(`api:${keyId}`, limit, 1); // per second
}

/** Rate limit web endpoint: 10 requests per 10 seconds per user */
export async function rateLimitWeb(userId: string): Promise<RateLimitResult> {
  return rateLimit(`web:${userId}`, 10, 10);
}
