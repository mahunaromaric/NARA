"use client"

import { useEffect, useState } from "react"
import type { Project } from "@prisma/client"
import { FolderKanban, Trash2, Eye, Pencil, X } from "lucide-react"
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
    url: "",
  })

  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [editing, setEditing] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    technologies: "",
    learnings: "",
    url: "",
  })

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedProject(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedProject])

  function openProject(project: Project) {
    setSelectedProject(project)
    setEditing(false)
    setEditForm({
      name: project.name,
      description: project.description,
      technologies: project.technologies.join(", "),
      learnings: project.learnings ?? "",
      url: project.url ?? "",
    })
  }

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
        url: form.url,
      }),
    })

    setSaving(false)
    if (res.ok) {
      setForm({ name: "", description: "", technologies: "", learnings: "", url: "" })
      await loadProjects()
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/projects?id=${id}`, { method: "DELETE" })
    await loadProjects()
  }

  function handleEditChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setEditForm({ ...editForm, [e.target.name]: e.target.value })
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedProject) return
    setSavingEdit(true)

    const res = await fetch("/api/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedProject.id, ...editForm }),
    })

    setSavingEdit(false)
    if (res.ok) {
      const updated = await res.json()
      setSelectedProject(updated.project)
      setEditing(false)
      await loadProjects()
    }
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
          <Input
            label="Lien"
            name="url"
            value={form.url}
            onChange={handleChange}
            placeholder="https://... (portfolio, site, repo ou démo)"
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
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      openProject(project)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Eye size={15} />
                  </Button>
                  <Button
                    variant="danger"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(project.id)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="w-fit break-all text-sm text-blue underline underline-offset-2"
                  >
                    {project.url}
                  </a>
                )}
                <p
                  onClick={() => openProject(project)}
                  className="cursor-pointer whitespace-pre-wrap text-sm text-ink2"
                >
                  {project.description}
                </p>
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
                  <p className="whitespace-pre-wrap text-sm text-muted">
                    <span className="font-medium text-ink2">Apprentissages :</span>{" "}
                    {project.learnings}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <Card
            className="flex max-h-[90vh] w-full max-w-2xl flex-col gap-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {editing ? (
              <form onSubmit={handleSaveEdit} className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs uppercase tracking-widest text-blue">
                    ~ modifier le projet
                  </p>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditing(false)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <X size={15} />
                  </Button>
                </div>
                <Input
                  label="Nom du projet"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  required
                />
                <Textarea
                  label="Description"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  required
                  className="min-h-[80px]"
                />
                <Input
                  label="Technologies"
                  name="technologies"
                  value={editForm.technologies}
                  onChange={handleEditChange}
                  placeholder="React, Node.js, PostgreSQL... (séparées par des virgules)"
                />
                <Input
                  label="Lien"
                  name="url"
                  value={editForm.url}
                  onChange={handleEditChange}
                  placeholder="https://... (portfolio, site, repo ou démo)"
                />
                <Textarea
                  label="Apprentissages"
                  name="learnings"
                  value={editForm.learnings}
                  onChange={handleEditChange}
                  className="min-h-[80px]"
                />
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-borderlight pt-3">
                  <Button
                    type="submit"
                    disabled={savingEdit}
                    className="flex items-center gap-1.5"
                  >
                    <Pencil size={15} />
                    {savingEdit ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <FolderKanban size={18} className="shrink-0 text-blue" />
                  <h3 className="font-display font-semibold text-ink">
                    {selectedProject.name}
                  </h3>
                </div>
                {selectedProject.url && (
                  <a
                    href={selectedProject.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit break-all text-sm text-blue underline underline-offset-2"
                  >
                    {selectedProject.url}
                  </a>
                )}
                <div className="flex flex-col gap-4 overflow-y-auto rounded-lg border border-borderlight bg-zinc-50 p-4">
                  <p className="whitespace-pre-wrap text-sm text-ink2">
                    {selectedProject.description}
                  </p>
                  {selectedProject.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-bluelight px-2.5 py-0.5 font-sans text-xs text-bluedark"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {selectedProject.learnings && (
                    <p className="whitespace-pre-wrap text-sm text-muted">
                      <span className="font-medium text-ink2">
                        Apprentissages :
                      </span>{" "}
                      {selectedProject.learnings}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-borderlight pt-3">
                  <Button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-1.5"
                  >
                    <Pencil size={15} />
                    Modifier
                  </Button>
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedProject(null)
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <X size={15} />
                    Fermer
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
