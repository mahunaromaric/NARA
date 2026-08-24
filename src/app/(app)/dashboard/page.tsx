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
  ArrowRight,
  CalendarClock,
} from "lucide-react"
import type { Post } from "@prisma/client"
import { Card } from "@/components/ui/Card"

const STATUS_STYLES: Record<string, string> = {
  brouillon: "bg-zinc-100 text-ink2",
  a_revoir: "bg-orange/10 text-orange",
  programme: "bg-bluelight text-blue",
  publie: "bg-green/10 text-green",
}

const FORMAT_LABELS: Record<string, string> = {
  "storytelling-emotionnel": "Émotionnel",
  technique: "Technique",
  "storytelling-pro": "Pro",
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    projects: "—",
    ideas: "—",
    ideasCount: "—",
    experiences: "—",
    documents: "—",
  })
  const [posts, setPosts] = useState<Post[]>([])
  const [now, setNow] = useState(0)

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/experiences").then((r) => r.json()),
      fetch("/api/knowledge").then((r) => r.json()),
      fetch("/api/posts").then((r) => r.json()),
      fetch("/api/ideas").then((r) => r.json()),
    ])
      .then(([p, e, d, ps, id]) => {
        setNow(Date.now())
        setPosts(ps.posts ?? [])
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

  const drafts = posts
    .filter((p) => p.status === "brouillon" || p.status === "a_revoir")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)

  const scheduled = posts
    .filter(
      (p) =>
        p.status === "programme" &&
        p.scheduledAt &&
        new Date(p.scheduledAt).getTime() >= now - 86400000
    )
    .sort(
      (a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime()
    )
    .slice(0, 3)

  const suggestions: { href: string; text: string }[] = []
  if (Number(stats.documents) === 0) {
    suggestions.push({
      href: "/knowledge",
      text: "Ta mémoire est vide — ajoute un premier document pour nourrir NARA.",
    })
  }
  if (Number(stats.ideasCount) === 0) {
    suggestions.push({
      href: "/ideas",
      text: "Génère tes premières idées de contenu à partir de ton contexte.",
    })
  }
  if (Number(stats.projects) === 0 && Number(stats.experiences) === 0) {
    suggestions.push({
      href: "/projects",
      text: "Ajoute un projet ou une expérience pour donner du contexte réel à NARA.",
    })
  }
  if (suggestions.length === 0) {
    suggestions.push({
      href: "/create",
      text: "Tout est en place. Il ne manque plus qu'à écrire le prochain post.",
    })
  }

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

      <div className="flex flex-col gap-6">
        <Link
          href="/create"
          className="group flex items-center justify-between gap-4 rounded-xl border border-blue/20 bg-bluelight p-6 transition-colors hover:border-blue"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue text-white">
              <PenLine size={20} />
            </span>
            <div>
              <p className="font-display font-semibold text-ink transition-colors group-hover:text-blue">
                Créer un post
              </p>
              <p className="text-sm text-muted">
                Choisis une accroche, NARA écrit la suite.
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="shrink-0 text-slate transition-transform group-hover:translate-x-1 group-hover:text-blue"
          />
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-3 lg:col-span-2">
            <p className="font-mono text-xs uppercase tracking-widest text-blue">
              ~ reprendre
            </p>
            {drafts.length === 0 ? (
              <Card className="flex items-center gap-3 p-5">
                <BookOpen size={18} className="shrink-0 text-slate" />
                <p className="text-sm text-muted">
                  Aucun brouillon en attente. Tout est propre.
                </p>
              </Card>
            ) : (
              drafts.map((post) => (
                <Link key={post.id} href="/posts" className="group">
                  <Card className="flex flex-col gap-2.5 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${STATUS_STYLES[post.status] ?? STATUS_STYLES.brouillon}`}
                      >
                        {post.status}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-sans text-xs text-ink2">
                        {FORMAT_LABELS[post.format] ?? post.format}
                      </span>
                      <span className="ml-auto font-mono text-xs text-slate">
                        {new Date(post.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm text-ink2 transition-colors group-hover:text-blue">
                      {post.content}
                    </p>
                  </Card>
                </Link>
              ))
            )}
          </div>

          <div className="flex flex-col gap-3">
            <p className="font-mono text-xs uppercase tracking-widest text-blue">
              ~ programmées
            </p>
            {scheduled.length === 0 ? (
              <Card className="flex items-center gap-3 p-5">
                <Calendar size={18} className="shrink-0 text-slate" />
                <p className="text-sm text-muted">Rien de programmé pour l&apos;instant.</p>
              </Card>
            ) : (
              scheduled.map((post) => (
                <Link key={post.id} href="/calendar" className="group">
                  <Card className="flex items-start gap-3 p-5">
                    <CalendarClock size={16} className="mt-0.5 shrink-0 text-blue" />
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-blue">
                        {new Date(post.scheduledAt!).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "long",
                        })}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-ink2 transition-colors group-hover:text-blue">
                        {post.content}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-blue">
            ~ suggestions
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((suggestion) => (
              <Link key={suggestion.href + suggestion.text} href={suggestion.href} className="group">
                <Card className="flex h-full items-center justify-between gap-3 p-4">
                  <p className="text-sm text-ink2 transition-colors group-hover:text-blue">
                    {suggestion.text}
                  </p>
                  <ArrowRight
                    size={15}
                    className="shrink-0 text-slate transition-transform group-hover:translate-x-0.5 group-hover:text-blue"
                  />
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
