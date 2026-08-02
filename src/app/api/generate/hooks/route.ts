import { NextResponse } from "next/server"
import { generateHooks } from "@/lib/ai/generate"
import { aiErrorFallback } from "@/lib/ai/client"
import { buildKnowledgeDocuments } from "@/lib/ai/knowledge"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import type { ContentFormat, Platform } from "@/types"

const VALID_FORMATS: ContentFormat[] = [
  "storytelling-emotionnel",
  "technique",
  "storytelling-pro",
]

const VALID_PLATFORMS: Platform[] = ["facebook", "linkedin", "x"]

export async function POST(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const allowed = await checkRateLimit("generate", getClientIp(request.headers))
  if (!allowed) {
    return NextResponse.json(
      { error: "Limite de génération atteinte, réessayez plus tard" },
      { status: 429 }
    )
  }

  const { idea, format, platform, projectId, experienceId, documentIds } =
    await request.json()

  if (!idea?.trim()) {
    return NextResponse.json({ error: "L'idée est requise" }, { status: 400 })
  }

  const safeFormat: ContentFormat =
    VALID_FORMATS.includes(format) ? format : "storytelling-emotionnel"
  const safePlatform: Platform =
    VALID_PLATFORMS.includes(platform) ? platform : "facebook"

  const selectedDocs: string[] = Array.isArray(documentIds)
    ? documentIds.filter((id): id is string => typeof id === "string")
    : []

  try {
    const [project, experience, profile, documents] = await Promise.all([
      projectId ? prisma.project.findUnique({ where: { id: projectId } }) : null,
      experienceId
        ? prisma.experience.findUnique({ where: { id: experienceId } })
        : null,
      prisma.profile.findFirst(),
      selectedDocs.length > 0
        ? prisma.document.findMany({ where: { id: { in: selectedDocs } } })
        : [],
    ])

    const hooks = await generateHooks({
      idea,
      format: safeFormat,
      platform: safePlatform,
      project,
      experience,
      profile,
      styleExamples: profile?.styleExamples ?? undefined,
      documents: buildKnowledgeDocuments(documents, selectedDocs),
    })

    return NextResponse.json({ hooks })
  } catch (error) {
    console.error("Erreur de génération des hooks:", error)
    const fallback = aiErrorFallback(error, "Erreur lors de la génération des hooks")
    return NextResponse.json(
      { error: fallback.error },
      { status: fallback.status }
    )
  }
}
