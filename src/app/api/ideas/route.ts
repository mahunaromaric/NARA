import { NextResponse } from "next/server"
import { generateIdeas } from "@/lib/ai/generate"
import { buildKnowledgeDocuments } from "@/lib/ai/knowledge"
import { aiErrorResponse, getQuota, recordAiUsage } from "@/lib/ai/usage"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"

const VALID_STATUSES = ["idee", "en_cours", "utilisee", "archivee"]

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const ideas = await prisma.contentIdea.findMany({
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ ideas })
}

export async function POST() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  try {
    const [profile, documents, projects, experiences] = await Promise.all([
      prisma.profile.findFirst(),
      prisma.document.findMany({ take: 10 }),
      prisma.project.findMany(),
      prisma.experience.findMany(),
    ])

    const knowledgeDocs = buildKnowledgeDocuments(documents)

    const context = [
      `Profil : ${profile?.name ?? "Non renseigné"} — ${profile?.role ?? ""} dans ${profile?.domain ?? ""}`,
      profile?.expertise ? `Expertise : ${profile.expertise}` : "",
      profile?.identity ? `Portrait de l'utilisateur : ${profile.identity}` : "",
      projects.length > 0
        ? `Projets : ${projects.map((p: { name: string; description: string; technologies: string[] }) => `${p.name} (${p.technologies.join(", ")}) : ${p.description}`).join(" | ")}`
        : "",
      experiences.length > 0
        ? `Expériences : ${experiences.map((e: { title: string; problem: string; solution: string }) => `${e.title} : ${e.problem} → ${e.solution}`).join(" | ")}`
        : "",
      knowledgeDocs.length > 0
        ? `Documents de connaissance : ${knowledgeDocs.map((d) => `${d.title} : ${d.content}`).join(" | ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n")

    const generated = await generateIdeas(
      context || "Aucune information disponible pour le moment. Génère des idées générales de contenu LinkedIn.",
      5
    )

    const created = await Promise.all(
      generated.ideas.map((title) =>
        prisma.contentIdea.create({
          data: { title, format: "storytelling-emotionnel" },
        })
      )
    )

    await recordAiUsage(generated.totalTokens ?? 0)
    const quota = await getQuota(generated.rateLimit)

    return NextResponse.json({
      ideas: created,
      quota,
      provider: generated.provider,
    })
  } catch (error) {
    console.error("Erreur de génération d'idées:", error)
    const fallback = await aiErrorResponse(
      error,
      "Erreur lors de la génération d'idées"
    )
    return NextResponse.json(
      { error: fallback.error, quota: fallback.quota ?? undefined },
      { status: fallback.status }
    )
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { id, status } = await request.json()

  if (!id) {
    return NextResponse.json({ error: "L'id est requis" }, { status: 400 })
  }

  if (!VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Statut invalide" }, { status: 400 })
  }

  const idea = await prisma.contentIdea.update({
    where: { id },
    data: { status },
  })

  return NextResponse.json({ idea })
}

export async function DELETE(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "L'id est requis" }, { status: 400 })
  }

  await prisma.contentIdea.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
