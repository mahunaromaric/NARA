import type { Document } from "@prisma/client"

export const MAX_KNOWLEDGE_DOCS = 5
export const MAX_DOC_CHARS = 1500
export const MAX_TOTAL_CHARS = 4000

export interface KnowledgeDoc {
  title: string
  type: string
  content: string
}

export function buildKnowledgeDocuments(
  documents: Document[],
  selectedIds?: string[]
): KnowledgeDoc[] {
  const selected = selectedIds?.length
    ? documents.filter((doc) => selectedIds.includes(doc.id))
    : documents

  const result: KnowledgeDoc[] = []
  let total = 0

  for (const doc of selected.slice(0, MAX_KNOWLEDGE_DOCS)) {
    const content = doc.content.slice(0, MAX_DOC_CHARS).trim()
    if (!content) continue

    const remaining = MAX_TOTAL_CHARS - total
    if (remaining <= 0) break

    const chunk = content.slice(0, remaining)
    result.push({ title: doc.title, type: doc.type, content: chunk })
    total += chunk.length
  }

  return result
}
