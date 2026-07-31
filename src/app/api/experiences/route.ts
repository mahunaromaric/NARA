import { NextResponse } from "next/server"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const experiences = await prisma.experience.findMany({
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ experiences })
}

export async function POST(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { title, problem, solution } = await request.json()

  if (!title?.trim() || !problem?.trim() || !solution?.trim()) {
    return NextResponse.json(
      { error: "Le titre, le problème et la solution sont requis" },
      { status: 400 }
    )
  }

  const experience = await prisma.experience.create({
    data: { title, problem, solution },
  })

  return NextResponse.json({ experience })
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

  await prisma.experience.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
