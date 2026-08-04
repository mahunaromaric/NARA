import { NextResponse } from "next/server"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const documents = await prisma.document.findMany({
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ documents })
}

export async function POST(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { title, type, content, tags } = await request.json()

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "Le titre et le contenu sont requis" },
      { status: 400 }
    )
  }

  const document = await prisma.document.create({
    data: {
      title,
      type: type ?? "note",
      content,
      tags:
        typeof tags === "string"
          ? tags.split(",").map((t: string) => t.trim()).filter(Boolean)
          : (tags ?? []),
    },
  })

  return NextResponse.json({ document })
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

  await prisma.document.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export async function PATCH(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { id, title, type, content, tags } = await request.json()

  if (!id) {
    return NextResponse.json({ error: "L'id est requis" }, { status: 400 })
  }

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "Le titre et le contenu sont requis" },
      { status: 400 }
    )
  }

  try {
    const document = await prisma.document.update({
      where: { id },
      data: {
        title,
        type: type ?? "note",
        content,
        tags:
          typeof tags === "string"
            ? tags.split(",").map((t: string) => t.trim()).filter(Boolean)
            : (tags ?? []),
      },
    })

    return NextResponse.json({ document })
  } catch {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 })
  }
}
