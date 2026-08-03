export type ProviderName = "gemini" | "groq"

interface ProviderConfig {
  name: ProviderName
  baseUrl: string
  apiKey: string
  model: string
}

const GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile"
const GEMINI_DEFAULT_MODEL = "gemini-2.5-flash"

export class AIError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "AIError"
    this.status = status
  }
}

export interface RateLimitInfo {
  limitRequests: number | null
  remainingRequests: number | null
  limitTokens: number | null
  remainingTokens: number | null
  resetTokens: string | null
}

export interface CompletionResult {
  content: string
  rateLimit: RateLimitInfo | null
  totalTokens: number | null
  provider: ProviderName | null
}

export interface QuotaExceededInfo {
  used: number | null
  limit: number | null
  resetIn: string | null
}

export function parseQuotaExceeded(message: string): QuotaExceededInfo | null {
  const usedMatch = message.match(/Used\s+(\d+)/)
  const limitMatch = message.match(/Limit\s+(\d+)/)
  const resetMatch = message.match(/try again in\s+([0-9.a-z]+)/)
  if (!usedMatch && !limitMatch && !resetMatch) return null
  return {
    used: usedMatch ? Number(usedMatch[1]) : null,
    limit: limitMatch ? Number(limitMatch[1]) : null,
    resetIn: resetMatch ? resetMatch[1].replace(/[.\s]+$/, "") : null,
  }
}

function parseRateLimit(headers: Headers): RateLimitInfo {
  const num = (v: string | null): number | null => {
    const n = Number(v)
    return Number.isFinite(n) ? n : null
  }
  return {
    limitRequests: num(headers.get("x-ratelimit-limit-requests")),
    remainingRequests: num(headers.get("x-ratelimit-remaining-requests")),
    limitTokens: num(headers.get("x-ratelimit-limit-tokens")),
    remainingTokens: num(headers.get("x-ratelimit-remaining-tokens")),
    resetTokens: headers.get("x-ratelimit-reset-tokens"),
  }
}

export function aiErrorFallback(error: unknown, genericMessage: string): {
  error: string
  status: number
} {
  if (error instanceof AIError && error.status === 429) {
    return {
      error: "Quota IA atteint pour le moment, réessayez dans quelques minutes.",
      status: 429,
    }
  }
  return { error: genericMessage, status: 500 }
}

function geminiConfig(): ProviderConfig | null {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  return {
    name: "gemini",
    baseUrl: (
      process.env.GEMINI_BASE_URL ??
      "https://generativelanguage.googleapis.com/v1beta/openai"
    ).replace(/\/+$/, ""),
    apiKey,
    model: process.env.GEMINI_MODEL ?? GEMINI_DEFAULT_MODEL,
  }
}

function groqConfig(): ProviderConfig | null {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) return null
  return {
    name: "groq",
    baseUrl: "https://api.groq.com/openai/v1",
    apiKey,
    model: GROQ_DEFAULT_MODEL,
  }
}

export function getProviders(): ProviderConfig[] {
  const gemini = geminiConfig()
  const groq = groqConfig()
  const providers: ProviderConfig[] = []
  if (process.env.AI_PRIMARY_PROVIDER === "groq") {
    if (groq) providers.push(groq)
    if (gemini) providers.push(gemini)
  } else {
    if (gemini) providers.push(gemini)
    if (groq) providers.push(groq)
  }
  return providers
}

export function getPrimaryProviderName(): ProviderName | null {
  return getProviders()[0]?.name ?? null
}

function buildRequest(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number },
  stream = false
): RequestInit {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: options?.model ?? config.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2048,
      ...(stream ? { stream: true } : {}),
    }),
  }
}

async function fetchCompletion(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number }
): Promise<CompletionResult> {
  const response = await fetch(
    `${config.baseUrl}/chat/completions`,
    buildRequest(config, systemPrompt, userPrompt, options)
  )

  if (!response.ok) {
    const text = await response.text().catch(() => "")
    throw new AIError(response.status, text.slice(0, 300))
  }

  const rateLimit = parseRateLimit(response.headers)
  const data = await response.json()
  return {
    content: data.choices?.[0]?.message?.content ?? "",
    rateLimit,
    totalTokens: Number.isFinite(data.usage?.total_tokens)
      ? data.usage.total_tokens
      : null,
    provider: config.name,
  }
}

export async function generateCompletion(
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number }
): Promise<CompletionResult> {
  const providers = getProviders()
  if (providers.length === 0) {
    throw new AIError(500, "Aucun fournisseur IA configuré")
  }

  let lastError: unknown = null
  for (let i = 0; i < providers.length; i++) {
    try {
      return await fetchCompletion(
        providers[i],
        systemPrompt,
        userPrompt,
        options
      )
    } catch (error) {
      lastError = error
      if (!(error instanceof AIError && error.status === 429)) throw error
    }
  }
  throw lastError
}

export async function* generateCompletionStream(
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number }
): AsyncGenerator<string> {
  const providers = getProviders()
  if (providers.length === 0) {
    throw new AIError(500, "Aucun fournisseur IA configuré")
  }

  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null
  for (let i = 0; i < providers.length; i++) {
    const config = providers[i]
    try {
      const response = await fetch(
        `${config.baseUrl}/chat/completions`,
        buildRequest(config, systemPrompt, userPrompt, options, true)
      )
      if (!response.ok || !response.body) {
        const text = await response.text().catch(() => "")
        throw new AIError(response.status, text.slice(0, 300))
      }
      reader = response.body.getReader()
      break
    } catch (error) {
      if (error instanceof AIError && error.status === 429) {
        continue
      }
      throw error
    }
  }

  if (!reader) throw new AIError(429, "Quota IA atteint sur tous les fournisseurs")

  const decoder = new TextDecoder()
  let buffer = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split("\n")
      buffer = lines.pop() ?? ""

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith("data:")) continue

        const payload = trimmed.slice(5).trim()
        if (payload === "[DONE]") return

        try {
          const chunk = JSON.parse(payload)
          const delta = chunk.choices?.[0]?.delta?.content
          if (delta) yield delta
        } catch {
          // chunk malformé, on ignore
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}
