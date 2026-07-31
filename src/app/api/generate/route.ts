import { NextResponse } from "next/server"
import { generatePost } from "@/lib/ai/generate"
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

  const { idea, format, platform, projectId, experienceId, hook } =
    await request.json()

  if (!idea?.trim()) {
    return NextResponse.json({ error: "L'idée est requise" }, { status: 400 })
  }

  const safeFormat: ContentFormat =
    VALID_FORMATS.includes(format) ? format : "storytelling-emotionnel"
  const safePlatform: Platform =
    VALID_PLATFORMS.includes(platform) ? platform : "facebook"

  try {
    const [project, experience, profile] = await Promise.all([
      projectId ? prisma.project.findUnique({ where: { id: projectId } }) : null,
      experienceId
        ? prisma.experience.findUnique({ where: { id: experienceId } })
        : null,
      prisma.profile.findFirst(),
    ])

    const content = await generatePost({
      idea,
      format: safeFormat,
      platform: safePlatform,
      project,
      experience,
      profile,
      styleExamples: profile?.styleExamples ?? undefined,
      hook: typeof hook === "string" ? hook : undefined,
    })

    return NextResponse.json({ content })
  } catch (error) {
    console.error("Erreur de génération:", error)
    return NextResponse.json(
      { error: "Erreur lors de la génération" },
      { status: 500 }
    )
  }
}
