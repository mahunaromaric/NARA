"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  PenLine,
  Lightbulb,
  FileText,
  Menu,
  X,
  LogOut,
} from "lucide-react"
import { NavigationProgress } from "@/components/ui/NavigationProgress"

const DOCK_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "Créer", icon: PenLine },
  { href: "/ideas", label: "Idées", icon: Lightbulb },
  { href: "/posts", label: "Posts", icon: FileText },
]

const SHEET_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profil" },
  { href: "/knowledge", label: "Connaissances" },
  { href: "/projects", label: "Projets" },
  { href: "/experiences", label: "Expériences" },
  { href: "/ideas", label: "Idées" },
  { href: "/create", label: "Créer" },
  { href: "/posts", label: "Posts" },
  { href: "/calendar", label: "Calendrier" },
]

export function MobileNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }

    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  async function handleLogout() {
    setOpen(false)
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-5">
          {DOCK_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? "text-blue" : "text-muted hover:text-blue"
                }`}
              >
                <NavigationProgress />
                <item.icon size={20} strokeWidth={active ? 2.2 : 2} />
                {item.label}
              </Link>
            )
          })}
          <button
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-label="Ouvrir tout le menu"
            className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted transition-colors hover:text-blue"
          >
            <Menu size={20} />
            Plus
          </button>
        </div>
      </nav>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="anim-fade-in fixed inset-0 z-50 bg-black/40 backdrop-blur-sm lg:hidden"
        >
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Tout le menu"
            onClick={(e) => e.stopPropagation()}
            className="anim-fade-up absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-border bg-white pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4"
          >
            <div className="mb-3 flex items-center justify-between px-6">
              <span className="font-caveat text-2xl font-bold text-ink">nara</span>
              <button
                onClick={() => setOpen(false)}
                aria-label="Fermer le menu"
                className="rounded-lg p-2 text-muted transition-colors hover:text-blue"
              >
                <X size={22} />
              </button>
            </div>
            <nav className="flex flex-col px-4">
              {SHEET_ITEMS.map((item) => {
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-bluelight text-blue"
                        : "text-ink2 hover:bg-cream hover:text-blue"
                    }`}
                  >
                    <NavigationProgress />
                    {item.label}
                  </Link>
                )
              })}
              <div className="my-3 border-t border-border" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-500"
              >
                <LogOut size={18} />
                Déconnexion
              </button>
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
