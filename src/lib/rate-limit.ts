import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null

const loginLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "60 s"),
      prefix: "nara:login",
    })
  : null

const generateLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 h"),
      prefix: "nara:generate",
    })
  : null

export function getClientIp(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim() || null
  return headers.get("x-real-ip")
}

export async function checkRateLimit(
  scope: "login" | "generate",
  ip: string | null
): Promise<boolean> {
  const limiter = scope === "login" ? loginLimiter : generateLimiter
  if (!limiter || !ip) return true
  const { success } = await limiter.limit(ip)
  return success
}
