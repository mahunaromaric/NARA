"use client"

import { useEffect, useState } from "react"
import type { Project } from "@prisma/client"
import { FolderKanban, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Input, Textarea } from "@/components/ui/Field"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: "",
    description: "",
    technologies: "",
    learnings: "",
  })

  useEffect(() => {
    loadProjects()
  }, [])

  async function loadProjects() {
    const res = await fetch("/api/projects")
    const data = await res.json()
    setProjects(data.projects ?? [])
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

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        description: form.description,
        technologies: form.technologies,
        learnings: form.learnings,
      }),
    })

    setSaving(false)
    if (res.ok) {
      setForm({ name: "", description: "", technologies: "", learnings: "" })
      await loadProjects()
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/projects?id=${id}`, { method: "DELETE" })
    await loadProjects()
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <PageHeader
        eyebrow="~ projets"
        title="Mes projets"
        description="Enregistre tes projets pour enrichir le contexte de NARA."
      />

      <Card className="flex flex-col gap-4 p-6">
        <p className="font-display text-sm font-semibold text-ink">
          Nouveau projet
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Nom du projet"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <Textarea
            label="Description"
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            className="min-h-[80px]"
          />
          <Input
            label="Technologies"
            name="technologies"
            value={form.technologies}
            onChange={handleChange}
            placeholder="React, Node.js, PostgreSQL... (séparées par des virgules)"
          />
          <Textarea
            label="Apprentissages"
            name="learnings"
            value={form.learnings}
            onChange={handleChange}
            className="min-h-[80px]"
          />
          <Button type="submit" disabled={saving} className="self-start">
            {saving ? "Ajout..." : "Ajouter le projet"}
          </Button>
        </form>
      </Card>

      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-slate">
          Projets enregistrés ({projects.length})
        </p>

        {loading ? (
          <p className="text-sm text-slate">Chargement...</p>
        ) : projects.length === 0 ? (
          <p className="text-sm text-slate">Aucun projet pour le moment.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {projects.map((project) => (
              <Card key={project.id} className="flex flex-col gap-2 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <FolderKanban size={18} className="shrink-0 text-blue" />
                    <h3 className="font-display font-semibold text-ink">
                      {project.name}
                    </h3>
                  </div>
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(project.id)}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
                <p className="text-sm text-ink2">{project.description}</p>
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-bluelight px-2.5 py-0.5 font-sans text-xs text-bluedark"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                {project.learnings && (
                  <p className="text-sm text-muted">
                    <span className="font-medium text-ink2">Apprentissages :</span>{" "}
                    {project.learnings}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
