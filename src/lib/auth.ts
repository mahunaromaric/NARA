import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import { prisma } from "@/lib/db/prisma"

const SESSION_COOKIE = "nara_session"
const SESSION_INACTIVITY_MS = 20 * 60 * 1000
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export function verifyPassword(password: string, expected: string): boolean {
  const a = Buffer.from(password)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export async function createSession(): Promise<void> {
  const token = randomBytes(32).toString("base64url")
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  })
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + SESSION_INACTIVITY_MS),
    },
  })
}

export async function getSession(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return false

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
  })
  if (!session) return false
  if (session.expiresAt < new Date()) {
    await prisma.session.deleteMany({ where: { id: session.id } })
    return false
  }
  await prisma.session.update({
    where: { id: session.id },
    data: { expiresAt: new Date(Date.now() + SESSION_INACTIVITY_MS) },
  })
  return true
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  })
}

export async function requireAuth(): Promise<void> {
  const authenticated = await getSession()
  if (!authenticated) {
    redirect("/login")
  }
}

export async function requireAuthApi(): Promise<boolean> {
  return getSession()
}
