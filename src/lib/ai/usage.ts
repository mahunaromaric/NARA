import { Redis } from "@upstash/redis"
import {
  AIError,
  aiErrorFallback,
  getPrimaryProviderName,
  parseQuotaExceeded,
  type RateLimitInfo,
} from "./client"

export function dailyTokenLimit(): number {
  const provider = getPrimaryProviderName()
  if (provider === "gemini") {
    return Number(process.env.GEMINI_DAILY_TOKEN_LIMIT) || 1_000_000
  }
  return Number(process.env.GROQ_DAILY_TOKEN_LIMIT) || 100_000
}

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null

function todayKey(): string {
  return `nara:ai:usage:${new Date().toISOString().slice(0, 10)}`
}

function secondsUntilEndOfDay(): number {
  const now = Date.now()
  const end = new Date(now)
  end.setUTCHours(24, 0, 0, 0)
  return Math.max(60, Math.ceil((end.getTime() - now) / 1000))
}

export async function recordAiUsage(tokens: number): Promise<void> {
  if (!redis || !Number.isFinite(tokens) || tokens <= 0) return
  const key = todayKey()
  await redis.incrby(key, Math.round(tokens))
  await redis.expire(key, secondsUntilEndOfDay())
}

export async function syncAiUsage(used: number): Promise<void> {
  if (!redis || !Number.isFinite(used) || used < 0) return
  const key = todayKey()
  const current = Number(await redis.get(key)) || 0
  if (used > current) {
    await redis.set(key, Math.round(used), { ex: secondsUntilEndOfDay() })
  }
}

export async function getAiUsage(): Promise<{ used: number; limit: number }> {
  if (!redis) return { used: 0, limit: dailyTokenLimit() }
  const used = Number(await redis.get(todayKey())) || 0
  return { used, limit: dailyTokenLimit() }
}

export interface Quota {
  usedToday: number
  limitToday: number
  remainingTokensPerMin: number | null
  limitTokensPerMin: number | null
  resetTokensPerMin: string | null
  resetIn: string | null
}

export async function getQuota(rateLimit: RateLimitInfo | null): Promise<Quota> {
  const { used, limit } = await getAiUsage()
  return {
    usedToday: used,
    limitToday: limit,
    remainingTokensPerMin: rateLimit?.remainingTokens ?? null,
    limitTokensPerMin: rateLimit?.limitTokens ?? null,
    resetTokensPerMin: rateLimit?.resetTokens ?? null,
    resetIn: null,
  }
}

export async function aiErrorResponse(
  error: unknown,
  genericMessage: string
): Promise<{ error: string; status: number; quota: Quota | null }> {
  const fallback = aiErrorFallback(error, genericMessage)
  if (error instanceof AIError && error.status === 429) {
    const info = parseQuotaExceeded(error.message)
    if (info?.used) await syncAiUsage(info.used)
    const quota = await getQuota(null)
    return {
      ...fallback,
      quota: { ...quota, resetIn: info?.resetIn ?? null },
    }
  }
  return { ...fallback, quota: null }
}
