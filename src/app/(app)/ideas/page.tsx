"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Sparkles, Trash2, PenLine, Check } from "lucide-react"
import type { ContentIdea } from "@prisma/client"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"

const STATUS_STYLES: Record<string, string> = {
  idee: "bg-bluelight text-blue",
  en_cours: "bg-orange/10 text-orange",
  utilisee: "bg-green/10 text-green",
  archivee: "bg-zinc-100 text-slate",
}

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<ContentIdea[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    loadIdeas()
  }, [])

  async function loadIdeas() {
    const res = await fetch("/api/ideas")
    const data = await res.json()
    setIdeas(data.ideas ?? [])
    setLoading(false)
  }

  async function handleGenerate() {
    setGenerating(true)
    const res = await fetch("/api/ideas", { method: "POST" })
    if (res.ok) {
      await loadIdeas()
    }
    setGenerating(false)
  }

  async function handleStatusChange(id: string, status: string) {
    await fetch("/api/ideas", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })
    await loadIdeas()
  }

  async function handleDelete(id: string) {
    await fetch(`/api/ideas?id=${id}`, { method: "DELETE" })
    await loadIdeas()
  }

  const active = ideas.filter((i) => i.status !== "archivee")

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          eyebrow="~ idées"
          title="Mes idées"
          description="Les idées générées sont sauvegardées et prêtes à être transformées en posts."
        />
        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="shrink-0 self-start"
        >
          {generating ? (
            <span className="inline-flex items-center gap-2">
              <Sparkles size={16} className="animate-pulse" />
              Génération...
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Sparkles size={16} />
              Générer
            </span>
          )}
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-slate">Chargement...</p>
      ) : active.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <Sparkles size={32} className="text-slate" />
          <p className="font-display font-semibold text-ink">
            Aucune idée pour le moment
          </p>
          <p className="text-sm text-muted">
            Clique sur « Générer » pour que NARA te propose des idées basées
            sur ton profil, tes projets et tes expériences.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {active.map((idea, i) => (
            <Card key={idea.id} className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-4">
                <p className="flex flex-1 items-start gap-3 text-ink2">
                  <span className="mt-0.5 font-mono text-xs text-blue">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {idea.title}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${STATUS_STYLES[idea.status] ?? STATUS_STYLES.idee}`}
                >
                  {idea.status}
                </span>
              </div>
              <div className="flex flex-col gap-3 border-t border-borderlight pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-xs text-slate">
                  {new Date(idea.createdAt).toLocaleDateString("fr-FR")}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {idea.status !== "utilisee" && (
                    <Link href={`/create?ideaId=${idea.id}`}>
                      <Button variant="outline" className="px-3 py-1.5 text-xs">
                        <span className="inline-flex items-center gap-1.5">
                          <PenLine size={14} />
                          Créer ce post
                        </span>
                      </Button>
                    </Link>
                  )}
                  {idea.status === "idee" && (
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(idea.id, "en_cours")}
                      className="px-3 py-1.5 text-xs"
                    >
                      En cours
                    </Button>
                  )}
                  {idea.status === "en_cours" && (
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(idea.id, "utilisee")}
                      className="px-3 py-1.5 text-xs"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Check size={14} />
                        Utilisée
                      </span>
                    </Button>
                  )}
                  {idea.status !== "archivee" && (
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(idea.id, "archivee")}
                      className="px-3 py-1.5 text-xs"
                    >
                      Archiver
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(idea.id)}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {ideas.some((i) => i.status === "archivee") && (
        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-slate">
            ~ archivées ({ideas.filter((i) => i.status === "archivee").length})
          </p>
          <div className="flex flex-col gap-2">
            {ideas
              .filter((i) => i.status === "archivee")
              .map((idea) => (
                <Card key={idea.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <p className="line-clamp-1 min-w-0 flex-1 text-sm text-muted">{idea.title}</p>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(idea.id, "idee")}
                      className="px-3 py-1.5 text-xs"
                    >
                      Restaurer
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => handleDelete(idea.id)}
                      className="flex items-center gap-1.5 p-1.5 text-sm"
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
