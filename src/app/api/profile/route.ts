import { NextResponse } from "next/server"
import { prisma } from "@/lib/db/prisma"
import { requireAuthApi } from "@/lib/auth"

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const profile = await prisma.profile.findFirst()
  return NextResponse.json({ profile })
}

export async function PUT(request: Request) {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const {
    name,
    role,
    domain,
    location,
    languages,
    expertise,
    objectives,
    styleExamples,
    identity,
  } = await request.json()

  if (!name?.trim()) {
    return NextResponse.json(
      { error: "Le nom est requis" },
      { status: 400 }
    )
  }

  const existing = await prisma.profile.findFirst()

  const data = {
    name,
    role,
    domain,
    location,
    languages,
    expertise,
    objectives,
    styleExamples,
    identity,
  }

  const profile = existing
    ? await prisma.profile.update({ where: { id: existing.id }, data })
    : await prisma.profile.create({ data })

  return NextResponse.json({ profile })
}
