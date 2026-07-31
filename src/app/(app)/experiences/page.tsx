"use client"

import { useEffect, useState } from "react"
import type { Experience } from "@prisma/client"
import { Lightbulb, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Input, Textarea } from "@/components/ui/Field"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"

export default function ExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    title: "",
    problem: "",
    solution: "",
  })

  useEffect(() => {
    loadExperiences()
  }, [])

  async function loadExperiences() {
    const res = await fetch("/api/experiences")
    const data = await res.json()
    setExperiences(data.experiences ?? [])
    setLoading(false)
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const res = await fetch("/api/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    setSaving(false)
    if (res.ok) {
      setForm({ title: "", problem: "", solution: "" })
      await loadExperiences()
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/experiences?id=${id}`, { method: "DELETE" })
    await loadExperiences()
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <PageHeader
        eyebrow="~ expériences"
        title="Mes expériences"
        description="Chaque expérience est une matière première pour du contenu."
      />

      <Card className="flex flex-col gap-4 p-6">
        <p className="font-display text-sm font-semibold text-ink">
          Nouvelle expérience
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Titre"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
          />
          <Textarea
            label="Problème rencontré"
            name="problem"
            value={form.problem}
            onChange={handleChange}
            required
            className="min-h-[80px]"
          />
          <Textarea
            label="Solution"
            name="solution"
            value={form.solution}
            onChange={handleChange}
            required
            className="min-h-[80px]"
          />
          <Button type="submit" disabled={saving} className="self-start">
            {saving ? "Ajout..." : "Ajouter l'expérience"}
          </Button>
        </form>
      </Card>

      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-slate">
          Expériences enregistrées ({experiences.length})
        </p>

        {loading ? (
          <p className="text-sm text-slate">Chargement...</p>
        ) : experiences.length === 0 ? (
          <p className="text-sm text-slate">Aucune expérience pour le moment.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {experiences.map((experience) => (
              <Card key={experience.id} className="flex flex-col gap-2 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Lightbulb size={18} className="shrink-0 text-teal" />
                    <h3 className="font-display font-semibold text-ink">
                      {experience.title}
                    </h3>
                  </div>
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(experience.id)}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
                <p className="text-sm text-ink2">
                  <span className="font-medium text-ink2">Problème :</span>{" "}
                  {experience.problem}
                </p>
                <p className="text-sm text-ink2">
                  <span className="font-medium text-ink2">Solution :</span>{" "}
                  {experience.solution}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
