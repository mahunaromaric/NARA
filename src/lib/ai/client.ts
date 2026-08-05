export type ProviderName = "gemini" | "groq"

type ProviderKind = "native" | "openai"

interface ProviderConfig {
  name: ProviderName
  kind: ProviderKind
  baseUrl: string
  apiKey: string
  model: string
}

const GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile"
const GEMINI_DEFAULT_MODEL = "gemini-2.5-flash"
const GEMINI_DEFAULT_MAX_TOKENS = 8192
const GROQ_DEFAULT_MAX_TOKENS = 4096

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
    kind: "native",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    apiKey,
    model: process.env.GEMINI_MODEL ?? GEMINI_DEFAULT_MODEL,
  }
}

function groqConfig(): ProviderConfig | null {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) return null
  return {
    name: "groq",
    kind: "openai",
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

async function callNative(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number },
  stream = false
): Promise<Response> {
  const model = options?.model ?? config.model
  return fetch(
    `${config.baseUrl}/models/${model}:generateContent${
      stream ? "?alt=sse" : ""
    }`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: options?.temperature ?? 0.7,
          maxOutputTokens:
            options?.maxTokens ?? GEMINI_DEFAULT_MAX_TOKENS,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    }
  )
}

async function callOpenAI(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number },
  stream = false
): Promise<Response> {
  return fetch(`${config.baseUrl}/chat/completions`, {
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
      max_tokens: options?.maxTokens ?? GROQ_DEFAULT_MAX_TOKENS,
      ...(stream ? { stream: true } : {}),
    }),
  })
}

function callProvider(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number },
  stream = false
): Promise<Response> {
  return config.kind === "native"
    ? callNative(config, systemPrompt, userPrompt, options, stream)
    : callOpenAI(config, systemPrompt, userPrompt, options, stream)
}

async function fetchCompletion(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number }
): Promise<CompletionResult> {
  const response = await callProvider(config, systemPrompt, userPrompt, options)

  if (!response.ok) {
    const text = await response.text().catch(() => "")
    throw new AIError(response.status, text.slice(0, 300))
  }

  const rateLimit = parseRateLimit(response.headers)
  const data = await response.json()

  if (config.kind === "native") {
    const parts =
      data?.candidates?.[0]?.content?.parts?.map(
        (p: { text?: string }) => p.text ?? ""
      ) ?? []
    return {
      content: parts.join(""),
      rateLimit,
      totalTokens: Number.isFinite(data?.usageMetadata?.totalTokenCount)
        ? data.usageMetadata.totalTokenCount
        : null,
      provider: config.name,
    }
  }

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

  let providerIndex = 0
  let response: Response | null = null
  while (providerIndex < providers.length) {
    const config = providers[providerIndex]
    try {
      const res = await callProvider(
        config,
        systemPrompt,
        userPrompt,
        options,
        true
      )
      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "")
        throw new AIError(res.status, text.slice(0, 300))
      }
      response = res
      break
    } catch (error) {
      if (error instanceof AIError && error.status === 429) {
        providerIndex++
        continue
      }
      throw error
    }
  }

  if (!response || !response.body) {
    throw new AIError(429, "Quota IA atteint sur tous les fournisseurs")
  }

  const config = providers[providerIndex]
  if (config.kind === "native") {
    const result = await fetchCompletion(
      config,
      systemPrompt,
      userPrompt,
      options
    )
    yield result.content
    return
  }

  const reader = response.body.getReader()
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
