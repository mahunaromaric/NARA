"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Lock } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Field"
import { Card } from "@/components/ui/Card"

export default function LoginPage() {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      router.push("/dashboard")
      router.refresh()
    } else {
      const data = await res.json().catch(() => null)
      setError(data?.error ?? "Erreur lors de la connexion")
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-cream p-8">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="/"
          className="font-caveat text-3xl font-bold text-ink text-center hover:text-blue transition-colors"
        >
          Nara
        </Link>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1 text-center">
              <h1 className="font-display text-2xl font-bold text-ink">
                Se connecter
              </h1>
              <p className="text-sm text-muted">
                Accède à ton espace personnel
              </p>
            </div>

            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate"
              />
              <Input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-11"
                autoFocus
              />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button
              type="submit"
              disabled={!password}
              className="w-full py-2.5"
            >
              Se connecter
            </Button>
          </form>
        </Card>

        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 text-sm text-muted hover:text-blue transition-colors"
        >
          <ArrowLeft size={14} />
          Retour à l’accueil
        </Link>
      </div>
    </div>
  )
}
