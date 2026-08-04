"use client"

import { useEffect, useRef, useState } from "react"
import type { Document } from "@prisma/client"
import { Plus, Trash2, X, FolderOpen, FileUp, Eye, Pencil } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Input, Select, Textarea } from "@/components/ui/Field"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"
import { importFromFiles, importFromFolder, type ImportedDocument } from "@/lib/import/documents"

const TYPES = ["cv", "article", "note", "readme", "autre"]

const TYPE_STYLES: Record<string, string> = {
  cv: "bg-bluelight text-blue",
  article: "bg-green/10 text-green",
  note: "bg-purple/10 text-purple",
  readme: "bg-orange/10 text-orange",
  autre: "bg-pink/10 text-pink",
}

export default function KnowledgePage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [importing, setImporting] = useState(false)
  const [importMessage, setImportMessage] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    title: "",
    type: "note",
    content: "",
    tags: "",
  })

  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const [editing, setEditing] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [editForm, setEditForm] = useState({
    title: "",
    type: "note",
    content: "",
    tags: "",
  })

  useEffect(() => {
    loadDocuments()
  }, [])

  useEffect(() => {
    if (!selectedDoc) return
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedDoc(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedDoc])

  function openDoc(doc: Document) {
    setSelectedDoc(doc)
    setEditing(false)
    setEditForm({
      title: doc.title,
      type: doc.type,
      content: doc.content,
      tags: doc.tags.join(", "),
    })
  }

  async function loadDocuments() {
    const res = await fetch("/api/knowledge")
    const data = await res.json()
    setDocuments(data.documents ?? [])
    setLoading(false)
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const res = await fetch("/api/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    setSaving(false)
    if (res.ok) {
      setForm({ title: "", type: "note", content: "", tags: "" })
      setShowForm(false)
      await loadDocuments()
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/knowledge?id=${id}`, { method: "DELETE" })
    await loadDocuments()
  }

  function handleEditChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setEditForm({ ...editForm, [e.target.name]: e.target.value })
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedDoc) return
    setSavingEdit(true)

    const res = await fetch("/api/knowledge", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedDoc.id, ...editForm }),
    })

    setSavingEdit(false)
    if (res.ok) {
      await loadDocuments()
      const updated = await res.json()
      setSelectedDoc(updated.document)
      setEditing(false)
    }
  }

  async function saveImportedDocuments(docs: ImportedDocument[]) {
    const existing = new Set(documents.map((d) => d.title.toLowerCase()))
    let imported = 0
    let skipped = 0

    for (const doc of docs) {
      if (existing.has(doc.title.toLowerCase())) {
        skipped++
        continue
      }
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doc),
      })
      if (res.ok) {
        imported++
        existing.add(doc.title.toLowerCase())
      }
    }

    await loadDocuments()
    return { imported, skipped }
  }

  async function handleFilesImport(files: FileList | null) {
    if (!files || files.length === 0) return
    setImporting(true)
    setImportMessage("")

    try {
      const docs = await importFromFiles(Array.from(files))
      const { imported, skipped } = await saveImportedDocuments(docs)
      const ignored = files.length - docs.length
      setImportMessage(
        `${imported} document${imported > 1 ? "s" : ""} importé${imported > 1 ? "s" : ""}${skipped > 0 ? `, ${skipped} doublon${skipped > 1 ? "s" : ""} ignoré${skipped > 1 ? "s" : ""}` : ""}${ignored > 0 ? `, ${ignored} fichier${ignored > 1 ? "s" : ""} non pris en charge` : ""}.`
      )
    } catch {
      setImportMessage("Erreur lors de la lecture des fichiers.")
    } finally {
      setImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  async function handleFolderImport() {
    setImporting(true)
    setImportMessage("")

    try {
      const result = await importFromFolder()
      const { imported, skipped } = await saveImportedDocuments(result.documents)
      const parts = [
        `${imported} document${imported > 1 ? "s" : ""} importé${imported > 1 ? "s" : ""}`,
      ]
      if (skipped > 0)
        parts.push(`${skipped} doublon${skipped > 1 ? "s" : ""} ignoré${skipped > 1 ? "s" : ""}`)
      if (result.unsupported.length > 0)
        parts.push(`${result.unsupported.length} fichier${result.unsupported.length > 1 ? "s" : ""} ignoré${result.unsupported.length > 1 ? "s" : ""} (format non supporté)`)
      if (result.tooLarge.length > 0)
        parts.push(`${result.tooLarge.length} fichier${result.tooLarge.length > 1 ? "s" : ""} trop lourd${result.tooLarge.length > 1 ? "s" : ""} (> 200 ko)`)
      setImportMessage(parts.join(", ") + ".")
    } catch {
      setImportMessage("Import de dossier non supporté par ce navigateur.")
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          eyebrow="~ mémoire"
          title="Ma mémoire"
          description="Importe des documents pour enrichir la connaissance de NARA."
        />
        <Button
          variant={showForm ? "outline" : "primary"}
          onClick={() => setShowForm(!showForm)}
          className="shrink-0"
        >
          {showForm ? (
            <span className="inline-flex items-center gap-1.5">
              <X size={16} />
              Fermer
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Plus size={16} />
              Ajouter
            </span>
          )}
        </Button>
      </div>

      <Card className="flex flex-col gap-3 p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-blue">
          ~ importer des documents
        </p>
        <p className="text-sm text-muted">
          Formats supportés : .txt, .md, .json, .html (max 200 ko). Le type
          (cv, article, readme...) est détecté automatiquement. Tes fichiers
          ne quittent jamais ton navigateur : seul le texte est importé.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleFolderImport}
            disabled={importing}
          >
            <span className="inline-flex items-center gap-1.5">
              <FolderOpen size={16} />
              Importer un dossier
            </span>
          </Button>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
          >
            <span className="inline-flex items-center gap-1.5">
              <FileUp size={16} />
              Importer des fichiers
            </span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".txt,.md,.markdown,.json,.html"
            className="hidden"
            onChange={(e) => handleFilesImport(e.target.files)}
          />
          {importing && <p className="text-sm text-slate">Import en cours...</p>}
        </div>
        {importMessage && (
          <p className="text-sm text-ink2">{importMessage}</p>
        )}
      </Card>

      {showForm && (
        <Card className="flex flex-col gap-4 p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Titre"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
            <Select label="Type" name="type" value={form.type} onChange={handleChange}>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label="Contenu"
            name="content"
            value={form.content}
            onChange={handleChange}
            required
            placeholder="Colle le contenu du document ici..."
            className="min-h-[150px]"
          />

          <Input
            label="Tags"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="react, backend, carrière... (séparés par des virgules)"
          />

          <Button type="submit" disabled={saving} className="self-start">
            {saving ? "Ajout..." : "Ajouter le document"}
          </Button>
          </form>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-slate">
          Documents importés ({documents.length})
        </p>

        {loading ? (
          <p className="text-sm text-slate">Chargement...</p>
        ) : documents.length === 0 ? (
          <p className="text-sm text-slate">Aucun document pour le moment.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {documents.map((doc) => (
              <Card key={doc.id} className="flex flex-col gap-2 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${TYPE_STYLES[doc.type] ?? TYPE_STYLES.autre}`}
                      >
                        {doc.type}
                      </span>
                      <h3 className="font-display font-semibold text-ink">
                        {doc.title}
                      </h3>
                    </div>
                    <p className="font-mono text-xs text-slate">
                      {new Date(doc.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation()
                      openDoc(doc)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Eye size={15} />
                  </Button>
                  <Button
                    variant="danger"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(doc.id)
                    }}
                    className="flex items-center gap-1.5 p-1.5 text-sm"
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
                <p
                  onClick={() => openDoc(doc)}
                  className="cursor-pointer whitespace-pre-wrap text-sm text-ink2 line-clamp-3"
                >
                  {doc.content}
                </p>
                {doc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {doc.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-bluelight px-2.5 py-0.5 font-sans text-xs text-bluedark"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {selectedDoc && (
        <div
          onClick={() => setSelectedDoc(null)}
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
                    ~ modifier le document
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
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input
                    label="Titre"
                    name="title"
                    value={editForm.title}
                    onChange={handleEditChange}
                    required
                  />
                  <Select
                    label="Type"
                    name="type"
                    value={editForm.type}
                    onChange={handleEditChange}
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>
                <Textarea
                  label="Contenu"
                  name="content"
                  value={editForm.content}
                  onChange={handleEditChange}
                  required
                  className="min-h-[150px]"
                />
                <Input
                  label="Tags"
                  name="tags"
                  value={editForm.tags}
                  onChange={handleEditChange}
                  placeholder="react, backend, carrière... (séparés par des virgules)"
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
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${TYPE_STYLES[selectedDoc.type] ?? TYPE_STYLES.autre}`}
                  >
                    {selectedDoc.type}
                  </span>
                  <h3 className="font-display font-semibold text-ink">
                    {selectedDoc.title}
                  </h3>
                </div>
                <div className="overflow-y-auto rounded-lg border border-borderlight bg-zinc-50 p-4">
                  <p className="whitespace-pre-wrap text-sm text-ink2">
                    {selectedDoc.content}
                  </p>
                </div>
                {selectedDoc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDoc.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-bluelight px-2.5 py-0.5 font-sans text-xs text-bluedark"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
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
                      setSelectedDoc(null)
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
