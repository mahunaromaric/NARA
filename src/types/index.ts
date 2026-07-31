import type { Post, ContentIdea, Document, Project, Experience, Profile } from "@prisma/client"

export type { Post, ContentIdea, Document, Project, Experience, Profile }

export type PostStatus = "brouillon" | "a_revoir" | "programme" | "publie"
export type IdeaStatus = "idee" | "en_cours" | "utilisee" | "archivee"
export type DocumentType = "cv" | "article" | "note" | "readme" | "autre"
export type ContentFormat = "storytelling-emotionnel" | "technique" | "storytelling-pro"
export type Platform = "facebook" | "linkedin" | "x"

export interface GeneratePostRequest {
  idea: string
  format?: ContentFormat
  platform?: Platform
  projectId?: string
  experienceId?: string
  documentIds?: string[]
}

export interface GenerateIdeasRequest {
  projectIds?: string[]
  experienceIds?: string[]
  count?: number
}
