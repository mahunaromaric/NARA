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
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const isDev = process.env.NODE_ENV === "development"

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""};
    style-src 'self'${isDev ? " 'unsafe-inline'" : ` 'nonce-${nonce}'`};
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `
  const contentSecurityPolicyHeaderValue = cspHeader
    .replace(/\s{2,}/g, " ")
    .trim()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-nonce", nonce)
  requestHeaders.set(
    "Content-Security-Policy",
    contentSecurityPolicyHeaderValue
  )

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })
  response.headers.set(
    "Content-Security-Policy",
    contentSecurityPolicyHeaderValue
  )

  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (isProtected) {
    const isApi = pathname.startsWith("/api/")
    const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value)

    if (!hasSession) {
      if (isApi) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
      }
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|.*\\..*).*)"],
}
