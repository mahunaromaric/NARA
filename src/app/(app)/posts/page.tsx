"use client"

import { useEffect, useState } from "react"
import { Trash2, PenLine, Check, CalendarClock, Eye, Copy, X } from "lucide-react"
import type { Post } from "@prisma/client"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"

const STATUSES = ["brouillon", "a_revoir", "programme", "publie"]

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

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    loadPosts()
  }, [])

  useEffect(() => {
    if (!selectedPost) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedPost(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedPost])

  async function copyPost() {
    if (!selectedPost) return
    try {
      await navigator.clipboard.writeText(selectedPost.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // presse-papiers indisponible, on ignore
    }
  }

  async function loadPosts() {
    const res = await fetch("/api/posts")
    const data = await res.json()
    setPosts(data.posts ?? [])
    setLoading(false)
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch("/api/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })
    await loadPosts()
  }

  async function handleSchedule(id: string, date: string) {
    if (!date) return
    await fetch("/api/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "programme", scheduledAt: date }),
    })
    await loadPosts()
  }

  async function handleDelete(id: string) {
    await fetch(`/api/posts?id=${id}`, { method: "DELETE" })
    await loadPosts()
  }

  const byStatus = (status: string) =>
    posts.filter((p) => p.status === status).length

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          eyebrow="~ publications"
          title="Mes publications"
          description="Retrouve et gère les posts générés et enregistrés."
        />
        <Button onClick={() => (window.location.href = "/create")} className="shrink-0 self-start">
          <span className="inline-flex items-center gap-1.5">
            <PenLine size={16} />
            Nouveau
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATUSES.map((status) => (
          <Card key={status} className="p-4">
            <p className="font-sans text-sm font-medium text-muted">{status}</p>
            <p className="mt-1 font-caveat text-3xl font-bold text-ink">
              {byStatus(status)}
            </p>
          </Card>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate">Chargement...</p>
      ) : posts.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <PenLine size={32} className="text-slate" />
          <p className="font-display font-semibold text-ink">
            Aucune publication enregistrée
          </p>
          <p className="text-sm text-muted">
            Génère un post depuis la page « Créer » puis clique sur Enregistrer.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="flex flex-col gap-3 p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${STATUS_STYLES[post.status] ?? STATUS_STYLES.brouillon}`}
                  >
                    {post.status}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-sans text-xs text-ink2">
                    {post.platform}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-sans text-xs text-ink2">
                    {FORMAT_LABELS[post.format] ?? post.format}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <select
                    value={post.status}
                    onChange={(e) => handleStatusChange(post.id, e.target.value)}
                    className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-sm text-ink2 focus:outline-none focus:ring-2 focus:ring-blue"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {post.status === "programme" && (
                    <input
                      type="date"
                      value={
                        post.scheduledAt
                          ? new Date(post.scheduledAt).toISOString().slice(0, 10)
                          : ""
                      }
                      onChange={(e) => handleSchedule(post.id, e.target.value)}
                      className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-sm text-ink2 focus:outline-none focus:ring-2 focus:ring-blue"
                    />
                  )}
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedPost(post)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Eye size={15} />
                  </Button>
                  <Button
                    variant="danger"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(post.id)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
              <p
                onClick={() => setSelectedPost(post)}
                className="cursor-pointer whitespace-pre-wrap text-sm text-ink2 line-clamp-5"
              >
                {post.content}
              </p>
              <p className="font-sans text-xs text-muted">
                Clique sur le texte pour lire et copier le post complet.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-borderlight pt-3">
                <p className="font-mono text-xs text-slate">
                  Créé le {new Date(post.createdAt).toLocaleDateString("fr-FR")}
                </p>
                {post.status === "programme" && post.scheduledAt && (
                  <p className="flex items-center gap-1 font-mono text-xs text-blue">
                    <CalendarClock size={12} />
                    Programmée le{" "}
                    {new Date(post.scheduledAt).toLocaleDateString("fr-FR")}
                  </p>
                )}
                {post.status === "publie" && post.publishedAt && (
                  <p className="flex items-center gap-1 font-mono text-xs text-green">
                    <Check size={12} />
                    Publié le {new Date(post.publishedAt).toLocaleDateString("fr-FR")}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedPost && (
        <div
          onClick={() => setSelectedPost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <Card
            className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${STATUS_STYLES[selectedPost.status] ?? STATUS_STYLES.brouillon}`}
              >
                {selectedPost.status}
              </span>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-sans text-xs text-ink2">
                {selectedPost.platform}
              </span>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-sans text-xs text-ink2">
                {FORMAT_LABELS[selectedPost.format] ?? selectedPost.format}
              </span>
            </div>
            <div className="overflow-y-auto rounded-lg border border-borderlight bg-zinc-50 p-4">
              <p className="whitespace-pre-wrap text-sm text-ink2">
                {selectedPost.content}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-borderlight pt-3">
              <Button
                variant="primary"
                onClick={copyPost}
                className="flex items-center gap-1.5"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copié !" : "Copier"}
              </Button>
              <Button
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedPost(null)
                }}
                className="flex items-center gap-1.5"
              >
                <X size={15} />
                Fermer
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
