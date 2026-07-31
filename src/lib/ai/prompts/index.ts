import { buildEmotionalPrompt } from "./emotional"
import { buildTechniquePrompt } from "./technique"
import { buildStorytellingPrompt } from "./storytelling"
import type { PromptBuilder } from "./types"
import type { ContentFormat } from "@/types"

export const PROMPT_BUILDERS: Record<ContentFormat, PromptBuilder> = {
  "storytelling-emotionnel": buildEmotionalPrompt,
  technique: buildTechniquePrompt,
  "storytelling-pro": buildStorytellingPrompt,
}

export const FORMAT_LABELS: Record<ContentFormat, string> = {
  "storytelling-emotionnel": "Storytelling émotionnel",
  technique: "Technique / tutoriel",
  "storytelling-pro": "Storytelling pro",
}

export function getPromptBuilder(format: ContentFormat): PromptBuilder {
  return PROMPT_BUILDERS[format]
}
