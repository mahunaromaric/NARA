import type { ContentFormat, Platform } from "@/types"

export interface GenerationContext {
  idea: string
  project?: {
    name: string
    description: string
    technologies: string[]
    learnings: string | null
    url: string | null
  } | null
  experience?: {
    title: string
    problem: string
    solution: string
  } | null
  profile?: {
    name: string | null
    role: string | null
    domain: string | null
    expertise: string | null
    objectives: string | null
    identity: string | null
  } | null
  styleExamples?: string
  documents?: {
    title: string
    type: string
    content: string
  }[]
  format: ContentFormat
  platform: Platform
}

export interface BuiltPrompt {
  system: string
  user: string
}

export type PromptBuilder = (input: GenerationContext) => BuiltPrompt
