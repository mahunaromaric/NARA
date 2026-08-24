"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PenLine, RefreshCw, Check, Pencil, Save, CheckCheck, BookOpen, Gauge } from "lucide-react"
import type { Project, Experience, Document } from "@prisma/client"
import type { ContentFormat, Platform } from "@/types"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Select, Textarea } from "@/components/ui/Field"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"
import { SkeletonLine } from "@/components/ui/Skeleton"

interface Quota {
  usedToday: number
  limitToday: number
  remainingTokensPerMin?: number | null
  limitTokensPerMin?: number | null
  resetTokensPerMin?: string | null
  resetIn?: string | null
  provider?: string | null
}

const FORMATS: { value: ContentFormat; label: string }[] = [
  { value: "storytelling-emotionnel", label: "Storytelling émotionnel" },
  { value: "technique", label: "Technique / tutoriel" },
  { value: "storytelling-pro", label: "Storytelling pro" },
]

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X / Twitter" },
]

export default function CreatePage() {
  const router = useRouter()
  const [idea, setIdea] = useState("")
  const [format, setFormat] = useState<ContentFormat>("storytelling-emotionnel")
  const [platform, setPlatform] = useState<Platform>("facebook")
  const [projectId, setProjectId] = useState("")
  const [experienceId, setExperienceId] = useState("")

  const [hooks, setHooks] = useState<string[]>([])
  const [selectedHook, setSelectedHook] = useState("")
  const [generatingHooks, setGeneratingHooks] = useState(false)
  const [writing, setWriting] = useState(false)
  const [content, setContent] = useState("")
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")
  const [ideaId, setIdeaId] = useState<string | null>(null)
  const [quota, setQuota] = useState<Quota | null>(null)

  const [projects, setProjects] = useState<Project[]>([])
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [selectedDocs, setSelectedDocs] = useState<string[]>([])

  useEffect(() => {
    const paramIdeaId = new URLSearchParams(window.location.search).get("ideaId")

    fetch("/api/ai/usage")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (d) setQuota({ usedToday: d.usedToday, limitToday: d.limitToday })
      })
      .catch(() => {})

    Promise.all([
      fetch("/api/projects").then((res) => res.json()),
      fetch("/api/experiences").then((res) => res.json()),
      fetch("/api/knowledge").then((res) => res.json()),
      paramIdeaId ? fetch("/api/ideas").then((res) => res.json()) : null,
    ])
      .then(([p, e, k, ideas]) => {
        setProjects(p.projects ?? [])
        setExperiences(e.experiences ?? [])
        setDocuments(k.documents ?? [])
        if (paramIdeaId) {
          setIdeaId(paramIdeaId)
          if (ideas) {
            const match = (ideas.ideas ?? []).find(
              (item: { id: string }) => item.id === paramIdeaId
            )
            if (match) setIdea(match.title)
          }
        }
      })
      .catch(() => {
        router.push("/login")
      })
  }, [router])

  function toggleDoc(id: string) {
    setSelectedDocs((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  function payload() {
    return {
      idea,
      format,
      platform,
      projectId: projectId || undefined,
      experienceId: experienceId || undefined,
      documentIds: selectedDocs.length ? selectedDocs : undefined,
    }
  }

  async function handleGenerateHooks(e: React.FormEvent) {
    e.preventDefault()
    if (!idea.trim()) return

    setGeneratingHooks(true)
    setError("")
    setContent("")
    setSelectedHook("")

    try {
      const res = await fetch("/api/generate/hooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      })
      const data = await res.json()
      if (res.ok) {
        setHooks(data.hooks ?? [])
      } else {
        setError(data.error ?? "Erreur lors de la génération des hooks")
      }
      if (data.quota) setQuota({ ...data.quota, provider: data.provider ?? null })
    } catch {
      setError("Erreur de connexion")
    } finally {
      setGeneratingHooks(false)
    }
  }

  async function handleRegenerateHooks() {
    if (!idea.trim()) return
    setGeneratingHooks(true)
    setError("")
    setSelectedHook("")

    try {
      const res = await fetch("/api/generate/hooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      })
      const data = await res.json()
      if (res.ok) {
        setHooks(data.hooks ?? [])
      } else {
        setError(data.error ?? "Erreur lors de la génération des hooks")
      }
      if (data.quota) setQuota({ ...data.quota, provider: data.provider ?? null })
    } catch {
      setError("Erreur de connexion")
    } finally {
      setGeneratingHooks(false)
    }
  }

  async function handleWritePost() {
    if (!selectedHook.trim()) return

    setWriting(true)
    setError("")

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload(), hook: selectedHook }),
      })
      const data = await res.json()
      if (res.ok) {
        setContent(data.content ?? "")
        setDraft(data.content ?? "")
        setEditing(false)
        setSaved(false)
      } else {
        setError(data.error ?? "Erreur lors de la génération")
      }
      if (data.quota) setQuota({ ...data.quota, provider: data.provider ?? null })
    } catch {
      setError("Erreur de connexion")
    } finally {
      setWriting(false)
    }
  }

  async function handleSavePost() {
    if (!content.trim()) return

    setSaving(true)
    setError("")

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          platform,
          format,
          status: "brouillon",
          ideaId: ideaId ?? undefined,
        }),
      })
      if (res.ok) {
        setSaved(true)
        if (ideaId) {
          await fetch("/api/ideas", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: ideaId, status: "utilisee" }),
          })
        }
      } else {
        const data = await res.json()
        setError(data.error ?? "Erreur lors de l'enregistrement")
      }
    } catch {
      setError("Erreur de connexion")
    } finally {
      setSaving(false)
    }
  }

  function handleStartEditing() {
    setDraft(content)
    setEditing(true)
    setSaved(false)
  }

  function handleApplyEdit() {
    setContent(draft)
    setEditing(false)
    setSaved(false)
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <PageHeader
        eyebrow="~ créer"
        title="Créer un contenu"
        description="Donne une idée à NARA, choisis l'accroche, puis laisse-le rédiger la publication."
      />

      {quota && (
        <Card className="flex flex-col gap-2 p-4">
          <div className="flex items-center gap-2">
            <Gauge size={15} className="shrink-0 text-blue" />
            <p className="font-mono text-xs uppercase tracking-widest text-blue">
              ~ quota IA du jour
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-ink2">
              {quota.usedToday.toLocaleString("fr-FR")} /{" "}
              {quota.limitToday.toLocaleString("fr-FR")} tokens
            </p>
            {quota.provider && (
              <p className="text-xs text-slate">
                servi par {quota.provider === "groq" ? "Groq" : "Gemini"}
              </p>
            )}
            {quota.limitTokensPerMin != null &&
              quota.limitTokensPerMin > 0 &&
              quota.remainingTokensPerMin != null && (
              <p className="text-xs text-slate">
                {quota.remainingTokensPerMin.toLocaleString("fr-FR")} /{" "}
                {quota.limitTokensPerMin.toLocaleString("fr-FR")} tokens
                par minute
                {quota.resetTokensPerMin
                  ? ` (réinit. dans ${quota.resetTokensPerMin})`
                  : ""}
              </p>
            )}
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-borderlight">
            <div
              className={`h-full rounded-full transition-all ${
                quota.usedToday / quota.limitToday > 0.8
                  ? "bg-red-500"
                  : quota.usedToday / quota.limitToday > 0.5
                    ? "bg-orange"
                    : "bg-blue"
              }`}
              style={{
                width: `${Math.min(
                  100,
                  (quota.usedToday / quota.limitToday) * 100
                )}%`,
              }}
            />
          </div>
          {quota.usedToday / quota.limitToday > 0.8 && (
            <p className="text-xs text-red-500">
              {quota.resetIn
                ? `Quota IA presque épuisé : réessaie dans environ ${quota.resetIn}.`
                : "Quota quotidien presque épuisé : le quota se réinitialise à minuit UTC."}
            </p>
          )}
        </Card>
      )}

      <form onSubmit={handleGenerateHooks} className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="Format"
            value={format}
            onChange={(e) => setFormat(e.target.value as ContentFormat)}
          >
            {FORMATS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </Select>
          <Select
            label="Plateforme"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
          >
            {PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="Projet lié"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="">Aucun</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select
            label="Expérience liée"
            value={experienceId}
            onChange={(e) => setExperienceId(e.target.value)}
          >
            <option value="">Aucune</option>
            {experiences.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </Select>
        </div>

        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-blue" />
              <p className="font-display text-sm font-semibold text-ink">
                Documents de mémoire
              </p>
            </div>
            {selectedDocs.length > 0 && (
              <p className="font-mono text-xs text-muted">
                {selectedDocs.length} sélectionné
                {selectedDocs.length > 1 ? "s" : ""}
              </p>
            )}
          </div>
          <p className="text-xs text-muted">
            Choisis les documents que NARA doit utiliser comme source de faits.
          </p>
          {documents.length === 0 ? (
            <p className="text-sm text-slate">
              Aucun document. Importe-en dans la page Mémoire.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {documents.map((doc) => {
                const active = selectedDocs.includes(doc.id)
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => toggleDoc(doc.id)}
                    className={`group flex items-start gap-3 rounded-lg border px-4 py-3 text-left transition-all ${
                      active
                        ? "border-blue bg-bluelight text-ink"
                        : "border-border bg-white text-ink2 hover:border-blue"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        active
                          ? "border-blue bg-blue"
                          : "border-slate group-hover:border-blue"
                      }`}
                    >
                      {active && <Check size={12} className="text-white" />}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{doc.title}</span>
                      <span className="font-mono text-xs text-muted">
                        {doc.type}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </Card>

        <Textarea
          label="Ton idée"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Décris ton idée ici..."
          className="min-h-[120px]"
        />

        <Button
          type="submit"
          disabled={generatingHooks || !idea.trim()}
          className="self-start"
        >
          {generatingHooks ? (
            <span className="inline-flex items-center gap-2">
              <PenLine size={16} className="animate-pulse" />
              Génération des hooks...
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <PenLine size={16} />
              Générer des hooks
            </span>
          )}
        </Button>
      </form>

      {hooks.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-widest text-blue">
              ~ choisis ton accroche
            </p>
            <Button
              variant="outline"
              onClick={handleRegenerateHooks}
              disabled={generatingHooks}
            >
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw size={15} />
                Régénérer
              </span>
            </Button>
          </div>
          <div className="flex flex-col gap-3">
            {hooks.map((hook, i) => (
              <button
                key={i}
                onClick={() => setSelectedHook(hook)}
                className={`group flex items-start gap-3 rounded-xl border px-5 py-4 text-left transition-all ${
                  selectedHook === hook
                    ? "border-blue bg-bluelight text-ink"
                    : "border-border bg-white text-ink2 hover:border-blue"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-white transition-colors ${
                    selectedHook === hook
                      ? "border-blue bg-blue"
                      : "border-slate group-hover:border-blue"
                  }`}
                >
                  {selectedHook === hook && <Check size={12} />}
                </span>
                <span className="text-sm leading-relaxed">{hook}</span>
              </button>
            ))}
          </div>
          <Button
            onClick={handleWritePost}
            disabled={writing || !selectedHook}
            className="self-start"
          >
            {writing
              ? "Rédaction en cours..."
              : "Rédiger la publication"}
          </Button>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {writing && (
        <div className="flex flex-col gap-4" aria-busy="true">
          <p className="font-mono text-xs uppercase tracking-widest text-blue">
            ~ publication en rédaction
          </p>
          <Card className="p-6">
            <div className="space-y-3">
              <SkeletonLine />
              <SkeletonLine className="w-11/12" />
              <SkeletonLine className="w-4/5" />
              <SkeletonLine />
              <SkeletonLine className="w-2/3" />
            </div>
          </Card>
        </div>
      )}

      {content && (
        <div className="flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-widest text-blue">
            ~ publication générée
          </p>
          {editing ? (
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="min-h-[320px] font-sub leading-relaxed"
            />
          ) : (
            <Card className="whitespace-pre-wrap p-6 text-ink2 leading-relaxed">
              {content}
            </Card>
          )}
          <div className="flex flex-wrap items-center gap-3">
            {editing ? (
              <Button onClick={handleApplyEdit}>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCheck size={15} />
                  Valider les modifications
                </span>
              </Button>
            ) : (
              <Button variant="outline" onClick={handleStartEditing}>
                <span className="inline-flex items-center gap-1.5">
                  <Pencil size={15} />
                  Modifier
                </span>
              </Button>
            )}
            <Button
              onClick={handleSavePost}
              disabled={saving || editing}
            >
              <span className="inline-flex items-center gap-1.5">
                <Save size={15} />
                {saving ? "Enregistrement..." : "Enregistrer"}
              </span>
            </Button>
            {saved && (
              <p className="flex items-center gap-1.5 text-sm text-green">
                <Check size={14} />
                Publication enregistrée
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
