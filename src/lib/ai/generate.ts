import { generateCompletion, generateCompletionStream, type CompletionResult } from "./client"
import { getPromptBuilder } from "./prompts"
import { buildHooksPrompt } from "./prompts/hooks"
import type { GenerationContext, BuiltPrompt } from "./prompts/types"
import type { KnowledgeDoc } from "./knowledge"
import type { ContentFormat, Platform } from "@/types"
import type { Project, Experience, Profile } from "@prisma/client"

interface GeneratePostInput {
  idea: string
  format?: ContentFormat
  platform?: Platform
  project?: Project | null
  experience?: Experience | null
  profile?: Profile | null
  styleExamples?: string
  documents?: KnowledgeDoc[]
  hook?: string
}

const TEMPERATURE: Record<ContentFormat, number> = {
  "storytelling-emotionnel": 0.7,
  technique: 0.3,
  "storytelling-pro": 0.6,
}

function buildContext(input: GeneratePostInput): GenerationContext {
  return {
    idea: input.idea,
    project: input.project ?? undefined,
    experience: input.experience ?? undefined,
    profile: input.profile ?? undefined,
    styleExamples: input.styleExamples,
    documents: input.documents,
    format: input.format ?? "storytelling-emotionnel",
    platform: input.platform ?? "facebook",
  }
}

function applyHook(prompt: BuiltPrompt, hook?: string): BuiltPrompt {
  if (!hook?.trim()) return prompt
  const hookBlock = `\n\nHOOK CHOISI (commence la publication EXACTEMENT par cette accroche, sans la modifier) :
« ${hook.trim()} »

La suite doit découler naturellement de cette accroche et la prolonger. L'accroche est la première ligne de la publication.`
  return { ...prompt, user: `${prompt.user}\n${hookBlock}` }
}

export async function generatePost(input: GeneratePostInput) {
  const context = buildContext(input)
  const builder = getPromptBuilder(context.format)
  const prompt = applyHook(builder(context), input.hook)

  const result = await generateCompletion(prompt.system, prompt.user, {
    temperature: TEMPERATURE[context.format],
  })
  return result
}

export async function generatePostStream(input: GeneratePostInput) {
  const context = buildContext(input)
  const builder = getPromptBuilder(context.format)
  const prompt = applyHook(builder(context), input.hook)

  const stream = await generateCompletionStream(prompt.system, prompt.user)
  return stream
}

export async function generateHooks(input: Omit<GeneratePostInput, "hook">) {
  const context = buildContext(input)
  const prompt = buildHooksPrompt(context)

  const result = await generateCompletion(prompt.system, prompt.user, {
    temperature: 0.8,
  })

  return {
    ...result,
    hooks: result.content
      .split("||")
      .map((hook) => hook.trim().replace(/^[-•]\s*/, ""))
      .filter((hook) => hook.length > 0)
      .slice(0, 3),
  }
}

export async function generateIdeas(
  context: string,
  count: number = 5
): Promise<CompletionResult & { ideas: string[] }> {
  const system = `Tu es un stratège de contenu. À partir des informations fournies, génère des idées de publications pertinentes et authentiques.
RÈGLE ABSOLUE : base-toi UNIQUEMENT sur les faits fournis (projets, expériences, compétences, portrait). N'invente jamais un projet, une technologie, un chiffre, un résultat ou une anecdote. Tout sujet hors des faits est ignoré.`

  const user = `Voici le contexte de l'utilisateur :\n${context}\n\nGénère ${count} idées de publications LinkedIn authentiques, basées sur ses expériences et connaissances. Chaque idée doit être concrète et exploitable. Format : une idée par ligne, commençant par "- ".

RÈGLES :
- Utilise UNIQUEMENT les faits du contexte : projets, expériences, compétences. N'invente aucun projet, aucune technologie, aucun chiffre, aucun résultat, aucune anecdote.
- Interdit les listes façon conseils (« Les 5 meilleures pratiques... », « Comment réussir... »).
- Chaque idée part d'un fait réel du contexte et reste fidèle à qui est l'utilisateur.`

  const result = await generateCompletion(system, user, {
    temperature: 0.7,
  })

  return {
    ...result,
    ideas: result.content
      .split("\n")
      .filter((line) => line.trim().startsWith("-"))
      .map((line) => line.trim().replace(/^-\s*/, "")),
  }
}
