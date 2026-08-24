"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { NavigationProgress } from "@/components/ui/NavigationProgress"

const SECTIONS = [
  {
    title: "~ espace",
    items: [
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "~ mémoire",
    items: [
      { href: "/profile", label: "Profil" },
      { href: "/knowledge", label: "Connaissances" },
      { href: "/projects", label: "Projets" },
      { href: "/experiences", label: "Expériences" },
    ],
  },
  {
    title: "~ contenu",
    items: [
      { href: "/ideas", label: "Idées" },
      { href: "/create", label: "Créer" },
      { href: "/posts", label: "Posts" },
      { href: "/calendar", label: "Calendrier" },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-border bg-white lg:flex">
      <div className="px-6 pb-6 pt-7">
        <Link
          href="/dashboard"
          className="inline-flex font-caveat text-3xl font-bold text-ink transition-colors hover:text-blue"
        >
          <NavigationProgress />
          nara
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-4">
        {SECTIONS.map((section) => (
          <div key={section.title} className="flex flex-col gap-1">
            <p className="px-3 pb-1 font-mono text-[11px] uppercase tracking-widest text-slate">
              {section.title}
            </p>
            {section.items.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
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
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-500"
        >
          <LogOut size={16} />
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
