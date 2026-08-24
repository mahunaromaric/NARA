"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  User,
  BookOpen,
  FolderKanban,
  Lightbulb,
  Sparkles,
  PenLine,
  Calendar,
  FileText,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { NavigationProgress } from "@/components/ui/NavigationProgress"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profil", icon: User },
  { href: "/knowledge", label: "Mémoire", icon: BookOpen },
  { href: "/projects", label: "Projets", icon: FolderKanban },
  { href: "/experiences", label: "Expériences", icon: Lightbulb },
  { href: "/ideas", label: "Idées", icon: Sparkles },
  { href: "/create", label: "Créer", icon: PenLine },
  { href: "/posts", label: "Posts", icon: FileText },
  { href: "/calendar", label: "Calendrier", icon: Calendar },
]

export function AppHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [open])

  async function handleLogout() {
    setOpen(false)
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-cream/90 backdrop-blur">
      <div
        ref={menuRef}
        className="relative mx-auto flex max-w-6xl items-center gap-6 px-6 py-4"
      >
        <Link
          href="/dashboard"
          className="shrink-0 font-caveat text-3xl font-bold text-ink hover:text-blue transition-colors"
        >
          <NavigationProgress />
          Nara
        </Link>

        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-blue bg-bluelight"
                    : "text-ink2 hover:text-blue hover:bg-bluelight"
                }`}
              >
                <NavigationProgress />
                <item.icon size={16} strokeWidth={2} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-2 lg:flex-none">
          <button
            onClick={handleLogout}
            title="Se déconnecter"
            className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-red-500 hover:bg-red-50"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
          <button
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            className="flex items-center rounded-lg p-2 text-ink2 transition-colors hover:text-blue hover:bg-bluelight lg:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <div className="absolute inset-x-0 top-full border-b border-border bg-cream shadow-sm lg:hidden">
            <nav className="flex flex-col gap-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "text-blue bg-bluelight"
                        : "text-ink2 hover:text-blue hover:bg-bluelight"
                    }`}
                  >
                    <NavigationProgress />
                    <item.icon size={18} strokeWidth={2} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
              <div className="my-2 border-t border-border" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:text-red-500 hover:bg-red-50"
              >
                <LogOut size={18} />
                Déconnexion
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
