import { NextResponse } from "next/server"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ projects })
}

export async function POST(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { name, description, technologies, learnings, url } =
    await request.json()

  if (!name?.trim() || !description?.trim()) {
    return NextResponse.json(
      { error: "Le nom et la description sont requis" },
      { status: 400 }
    )
  }

  const project = await prisma.project.create({
    data: {
      name,
      description,
      technologies:
        typeof technologies === "string"
          ? technologies.split(",").map((t: string) => t.trim()).filter(Boolean)
          : (technologies ?? []),
      learnings,
      url: typeof url === "string" ? url.trim() : null,
    },
  })

  return NextResponse.json({ project })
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

  await prisma.project.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}

export async function PATCH(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { id, name, description, technologies, learnings, url } =
    await request.json()

  if (!id) {
    return NextResponse.json({ error: "L'id est requis" }, { status: 400 })
  }

  if (!name?.trim() || !description?.trim()) {
    return NextResponse.json(
      { error: "Le nom et la description sont requis" },
      { status: 400 }
    )
  }

  try {
    const project = await prisma.project.update({
      where: { id },
      data: {
        name,
        description,
        technologies:
          typeof technologies === "string"
            ? technologies.split(",").map((t: string) => t.trim()).filter(Boolean)
            : (technologies ?? []),
        learnings,
        ...(typeof url === "string" ? { url: url.trim() } : {}),
      },
    })

    return NextResponse.json({ project })
  } catch {
    return NextResponse.json({ error: "Projet introuvable" }, { status: 404 })
  }
}
