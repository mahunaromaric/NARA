"use client"

import { useEffect, useState } from "react"
import { PenLine, Check } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Input, Textarea } from "@/components/ui/Field"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"

const FIELDS = [
  { label: "Nom", name: "name", placeholder: "Ton nom" },
  { label: "Métier", name: "role", placeholder: "Développeur, designer..." },
  { label: "Domaine", name: "domain", placeholder: "Tech, santé, éducation..." },
  { label: "Localisation", name: "location", placeholder: "Paris, France" },
  { label: "Langues", name: "languages", placeholder: "Français, Anglais" },
]

interface FormState {
  name: string
  role: string
  domain: string
  location: string
  languages: string
  expertise: string
  objectives: string
  styleExamples: string
  identity: string
}

const EMPTY: FormState = {
  name: "",
  role: "",
  domain: "",
  location: "",
  languages: "",
  expertise: "",
  objectives: "",
  styleExamples: "",
  identity: "",
}

export default function ProfilePage() {
  const [form, setForm] = useState<FormState>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          setForm({
            name: data.profile.name ?? "",
            role: data.profile.role ?? "",
            domain: data.profile.domain ?? "",
            location: data.profile.location ?? "",
            languages: data.profile.languages ?? "",
            expertise: data.profile.expertise ?? "",
            objectives: data.profile.objectives ?? "",
            styleExamples: data.profile.styleExamples ?? "",
            identity: data.profile.identity ?? "",
          })
        }
      })
      .finally(() => setLoading(false))
  }, [])

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value })
    setSaved(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)

    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })

    setSaving(false)
    setSaved(res.ok)
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="font-mono text-sm text-slate">Chargement...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <PageHeader
        eyebrow="~ identité"
        title="Mon identité"
        description="Ces informations permettent à NARA de comprendre qui tu es."
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <Input
              key={field.name}
              label={field.label}
              name={field.name}
              value={form[field.name as keyof FormState] as string}
              onChange={handleChange}
              placeholder={field.placeholder}
            />
          ))}
        </div>

        <Textarea
          label="Expertise"
          name="expertise"
          value={form.expertise}
          onChange={handleChange}
          placeholder="Tes domaines d'expertise..."
          className="min-h-[100px]"
        />

        <Textarea
          label="Objectifs"
          name="objectives"
          value={form.objectives}
          onChange={handleChange}
          placeholder="Ce que tu veux accomplir avec NARA..."
          className="min-h-[100px]"
        />

        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-2">
            <PenLine size={16} className="text-blue" />
            <p className="font-display text-sm font-semibold text-ink">
              Mon histoire
            </p>
          </div>
          <p className="text-xs text-muted">
            Raconte qui tu es : ton parcours, tes valeurs, tes expériences, tes
            projets. NARA s'en sert pour écrire dans ta voix et s'appuyer sur
            ton histoire réelle.
          </p>
          <Textarea
            name="identity"
            value={form.identity}
            onChange={handleChange}
            placeholder="Ton histoire, ce qui te définit..."
            className="min-h-[200px] font-mono text-xs leading-relaxed"
          />
        </Card>

        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-2">
            <PenLine size={16} className="text-blue" />
            <p className="font-display text-sm font-semibold text-ink">
              Mon style
            </p>
          </div>
          <p className="text-xs text-muted">
            Colle ici tes publications passées que tu aimes. NARA s'en inspire
            pour écrire dans ta voix. Plus tu en ajoutes, mieux il te ressemble.
          </p>
          <Textarea
            name="styleExamples"
            value={form.styleExamples}
            onChange={handleChange}
            placeholder="Colle tes posts ici..."
            className="min-h-[200px] font-mono text-xs leading-relaxed"
          />
        </Card>

        <div className="flex items-center gap-4">
          <Button type="submit" disabled={saving}>
            {saving ? "Enregistrement..." : "Enregistrer"}
          </Button>
          {saved && (
            <p className="flex items-center gap-1.5 text-sm text-green">
              <Check size={14} />
              Profil enregistré
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
