import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const SESSION_COOKIE = "nara_session"

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/profile",
  "/knowledge",
  "/projects",
  "/experiences",
  "/ideas",
  "/create",
  "/calendar",
  "/posts",
  "/api/generate",
  "/api/ideas",
  "/api/knowledge",
  "/api/profile",
  "/api/projects",
  "/api/experiences",
  "/api/posts",
]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (!isProtected) return NextResponse.next()

  const isApi = pathname.startsWith("/api/")
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value)

  if (!hasSession) {
    if (isApi) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    }
    const loginUrl = new URL("/login", request.url)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|.*\\..*).*)"],
}
