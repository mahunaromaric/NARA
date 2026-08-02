interface ProviderConfig {
  baseUrl: string
  apiKey: string
  model: string
}

const GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile"

export class AIError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "AIError"
    this.status = status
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

function getConfig(): ProviderConfig {
  if (process.env.AI_PROVIDER === "openai-compatible") {
    return {
      baseUrl: (process.env.OPENAI_COMPATIBLE_BASE_URL ?? "").replace(/\/+$/, ""),
      apiKey: process.env.OPENAI_COMPATIBLE_API_KEY ?? "",
      model: process.env.OPENAI_COMPATIBLE_MODEL ?? "",
    }
  }

  return {
    baseUrl: "https://api.groq.com/openai/v1",
    apiKey: process.env.GROQ_API_KEY ?? "",
    model: GROQ_DEFAULT_MODEL,
  }
}

export async function generateCompletion(
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number }
): Promise<string> {
  const config = getConfig()

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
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
    }),
  })

  if (!response.ok) {
    const text = await response.text().catch(() => "")
    throw new AIError(response.status, text.slice(0, 300))
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content ?? ""
}

export async function* generateCompletionStream(
  systemPrompt: string,
  userPrompt: string,
  options?: { model?: string; temperature?: number; maxTokens?: number }
): AsyncGenerator<string> {
  const config = getConfig()

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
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
      stream: true,
    }),
  })

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => "")
    throw new AIError(response.status, text.slice(0, 300))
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
