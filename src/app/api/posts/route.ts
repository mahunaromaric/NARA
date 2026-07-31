import { NextResponse } from "next/server"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"

const VALID_STATUSES = ["brouillon", "a_revoir", "programme", "publie"]
const VALID_FORMATS = ["storytelling-emotionnel", "technique", "storytelling-pro"]
const VALID_PLATFORMS = ["facebook", "linkedin", "x"]

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ posts })
}

export async function POST(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { content, platform, format, status, ideaId, scheduledAt, publishedAt } =
    await request.json()

  if (!content?.trim()) {
    return NextResponse.json(
      { error: "Le contenu est requis" },
      { status: 400 }
    )
  }

  const safePlatform = VALID_PLATFORMS.includes(platform)
    ? platform
    : "facebook"
  const safeFormat = VALID_FORMATS.includes(format)
    ? format
    : "storytelling-emotionnel"
  const safeStatus = VALID_STATUSES.includes(status) ? status : "brouillon"

  const post = await prisma.post.create({
    data: {
      content,
      platform: safePlatform,
      format: safeFormat,
      status: safeStatus,
      ideaId: ideaId || null,
      scheduledAt:
        safeStatus === "programme" && scheduledAt
          ? new Date(scheduledAt)
          : null,
      publishedAt: safeStatus === "publie" && publishedAt ? new Date(publishedAt) : null,
    },
  })

  return NextResponse.json({ post })
}

export async function PATCH(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { id, status, scheduledAt, publishedAt } = await request.json()

  if (!id) {
    return NextResponse.json({ error: "L'id est requis" }, { status: 400 })
  }

  const data: Record<string, string | Date | null> = {}

  if (status && VALID_STATUSES.includes(status)) {
    data.status = status
    if (status === "publie") {
      data.publishedAt = publishedAt ? new Date(publishedAt) : new Date()
      data.scheduledAt = null
    } else if (status === "programme") {
      data.scheduledAt = scheduledAt ? new Date(scheduledAt) : null
    } else {
      data.publishedAt = null
      data.scheduledAt = null
    }
  } else if (scheduledAt) {
    data.scheduledAt = new Date(scheduledAt)
  } else if (publishedAt) {
    data.publishedAt = new Date(publishedAt)
  }

  const post = await prisma.post.update({
    where: { id },
    data,
  })

  return NextResponse.json({ post })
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

  await prisma.post.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
