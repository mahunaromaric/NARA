"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  FolderKanban,
  Lightbulb,
  PenLine,
  BookOpen,
  Sparkles,
  Calendar,
  User,
  ArrowRight,
} from "lucide-react"
import { Card } from "@/components/ui/Card"

const QUICK_LINKS = [
  {
    href: "/create",
    label: "Créer un post",
    description: "Choisis une accroche, NARA écrit la suite",
    icon: PenLine,
    accent: "text-blue",
  },
  {
    href: "/ideas",
    label: "Mes idées",
    description: "Génère des idées de contenu",
    icon: Sparkles,
    accent: "text-purple",
  },
  {
    href: "/profile",
    label: "Mon profil",
    description: "Ta voix et ton style",
    icon: User,
    accent: "text-green",
  },
  {
    href: "/projects",
    label: "Mes projets",
    description: "Le contexte de ton travail",
    icon: FolderKanban,
    accent: "text-orange",
  },
  {
    href: "/posts",
    label: "Mes publications",
    description: "Gère tes posts et leurs statuts",
    icon: PenLine,
    accent: "text-pink",
  },
  {
    href: "/knowledge",
    label: "Ma mémoire",
    description: "Les documents qui nourrissent NARA",
    icon: BookOpen,
    accent: "text-teal",
  },
  {
    href: "/calendar",
    label: "Calendrier",
    description: "Planifie tes publications",
    icon: Calendar,
    accent: "text-pink",
  },
]

export default function DashboardPage() {
  const [stats, setStats] = useState({
    projects: "—",
    ideas: "—",
    ideasCount: "—",
    experiences: "—",
    documents: "—",
  })

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/experiences").then((r) => r.json()),
      fetch("/api/knowledge").then((r) => r.json()),
      fetch("/api/posts").then((r) => r.json()),
      fetch("/api/ideas").then((r) => r.json()),
    ])
      .then(([p, e, d, ps, id]) => {
        setStats({
          projects: String(p.projects?.length ?? 0),
          experiences: String(e.experiences?.length ?? 0),
          documents: String(d.documents?.length ?? 0),
          ideas: String(ps.posts?.length ?? 0),
          ideasCount: String(id.ideas?.length ?? 0),
        })
      })
      .catch(() => {})
  }, [])

  const statItems = [
    { label: "Projets", value: stats.projects, icon: FolderKanban, color: "text-blue" },
    { label: "Expériences", value: stats.experiences, icon: Lightbulb, color: "text-teal" },
    { label: "Idées", value: stats.ideasCount, icon: Sparkles, color: "text-purple" },
    { label: "Documents", value: stats.documents, icon: BookOpen, color: "text-orange" },
    { label: "Publications", value: stats.ideas, icon: PenLine, color: "text-pink" },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs uppercase tracking-widest text-blue">
          ~ dashboard
        </p>
        <h1 className="font-display text-3xl font-bold text-ink">
          Bon retour
        </h1>
        <p className="text-muted">Voici le résumé de ton espace NARA.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statItems.map((item) => (
          <Card key={item.label} className="p-6">
            <div className="flex items-center gap-3">
              <item.icon size={18} className={item.color} />
              <p className="font-sans text-sm font-medium text-muted">
                {item.label}
              </p>
            </div>
            <p className="mt-3 font-caveat text-4xl font-bold text-ink">
              {item.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <p className="font-mono text-xs uppercase tracking-widest text-blue">
          ~ accès rapides
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-white p-6 transition-colors hover:border-blue hover:bg-bluelight"
            >
              <div className="flex items-center justify-between">
                <item.icon size={22} className={item.accent} />
                <ArrowRight
                  size={16}
                  className="text-slate transition-transform group-hover:translate-x-0.5 group-hover:text-blue"
                />
              </div>
              <div>
                <p className="font-display font-semibold text-ink group-hover:text-blue transition-colors">
                  {item.label}
                </p>
                <p className="mt-1 text-sm text-muted">{item.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
