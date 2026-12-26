import { NextResponse } from "next/server"
import { createSession, verifyPassword } from "@/lib/auth"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 })
  }

  const { password } = (body ?? {}) as { password?: unknown }
  if (typeof password !== "string" || password.length === 0) {
    return NextResponse.json({ error: "Mot de passe manquant" }, { status: 400 })
  }

  const expected = process.env.APP_PASSWORD
  if (!expected) {
    return NextResponse.json(
      { error: "Configuration incomplète" },
      { status: 500 }
    )
  }

  const allowed = await checkRateLimit("login", getClientIp(request.headers))
  if (!allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives, réessayez plus tard" },
      { status: 429 }
    )
  }

  if (!verifyPassword(password, expected)) {
    return NextResponse.json({ error: "Mot de passe incorrect" }, { status: 401 })
  }

  try {
    await createSession()
  } catch (error) {
    console.error("Échec de création de session:", error)
    return NextResponse.json(
      { error: "Impossible de créer la session. Vérifiez la base de données." },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true })
}
