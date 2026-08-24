"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, CalendarDays, Check } from "lucide-react"
import type { Post } from "@prisma/client"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { Card } from "@/components/ui/Card"
import { BackLink } from "@/components/ui/BackLink"

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
]

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

function formatDate(d: Date) {
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}

export default function CalendarPage() {
  const now = new Date()
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() })
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/posts")
      .then((res) => res.json())
      .then((data) => {
        setPosts(data.posts ?? [])
      })
      .finally(() => setLoading(false))
  }, [])

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1)
    const offset = (first.getDay() + 6) % 7
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate()
    const cellsArr: (Date | null)[] = []
    for (let i = 0; i < offset; i++) cellsArr.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      cellsArr.push(new Date(cursor.year, cursor.month, d))
    }
    return cellsArr
  }, [cursor])

  const scheduledByDay = useMemo(() => {
    const map = new Map<string, Post[]>()
    for (const post of posts) {
      if (post.status !== "programme" || !post.scheduledAt) continue
      const key = new Date(post.scheduledAt).toDateString()
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(post)
    }
    return map
  }, [posts])

  const upcoming = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return posts
      .filter((p) => p.status === "programme" && p.scheduledAt)
      .sort(
        (a, b) =>
          new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime()
      )
      .filter((p) => new Date(p.scheduledAt!).getTime() >= today.getTime())
      .slice(0, 6)
  }, [posts])

  const published = useMemo(() => {
    return posts
      .filter((p) => p.status === "publie")
      .sort(
        (a, b) =>
          new Date(b.publishedAt ?? b.createdAt).getTime() -
          new Date(a.publishedAt ?? a.createdAt).getTime()
      )
      .slice(0, 6)
  }, [posts])

  function changeMonth(delta: number) {
    setCursor((prev) => {
      const month = prev.month + delta
      if (month < 0) return { year: prev.year - 1, month: 11 }
      if (month > 11) return { year: prev.year + 1, month: 0 }
      return { ...prev, month }
    })
  }

  const todayKey = new Date().toDateString()

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <BackLink />
      <PageHeader
        eyebrow="~ calendrier"
        title="Calendrier éditorial"
        description="Planifie et suis tes publications."
      />

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-lg font-bold capitalize text-ink">
            {MONTHS[cursor.month]} {cursor.year}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => changeMonth(-1)} className="p-2">
              <ChevronLeft size={16} />
            </Button>
            <Button
              variant="outline"
              onClick={() => setCursor({ year: now.getFullYear(), month: now.getMonth() })}
            >
              Aujourd’hui
            </Button>
            <Button variant="outline" onClick={() => changeMonth(1)} className="p-2">
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border bg-borderlight">
          {WEEKDAYS.map((w) => (
            <div
              key={w}
              className="bg-cream px-2 py-2 text-center font-mono text-xs uppercase tracking-widest text-slate"
            >
              {w}
            </div>
          ))}
          {cells.map((date, i) => {
            if (!date) {
              return <div key={`empty-${i}`} className="bg-white p-2" />
            }
            const key = date.toDateString()
            const dayPosts = scheduledByDay.get(key) ?? []
            const isToday = key === todayKey
            return (
              <div
                key={key}
                className={`flex min-h-[88px] flex-col gap-1 bg-white p-2 ${
                  isToday ? "ring-2 ring-inset ring-blue" : ""
                }`}
              >
                <span
                  className={`font-mono text-xs ${
                    isToday ? "font-bold text-blue" : "text-slate"
                  }`}
                >
                  {date.getDate()}
                </span>
                {dayPosts.map((post) => (
                  <div
                    key={post.id}
                    title={post.content.slice(0, 80)}
                    className="line-clamp-2 rounded-md bg-bluelight px-1.5 py-1 text-[11px] font-medium text-bluedark"
                  >
                    {post.platform}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-blue">
            ~ à publier prochainement
          </p>
          {loading ? (
            <p className="text-sm text-slate">Chargement...</p>
          ) : upcoming.length === 0 ? (
            <Card className="flex items-center gap-3 p-5">
              <CalendarDays size={20} className="shrink-0 text-slate" />
              <p className="text-sm text-muted">
                Aucune publication programmée. Passe un post en « programme »
                depuis la page Posts.
              </p>
            </Card>
          ) : (
            upcoming.map((post) => (
              <Card key={post.id} className="flex flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs font-bold text-blue">
                    {formatDate(new Date(post.scheduledAt!))}
                  </p>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-sans text-xs text-ink2">
                    {post.platform}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm text-ink2">{post.content}</p>
              </Card>
            ))
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs uppercase tracking-widest text-green">
            ~ récemment publiées
          </p>
          {loading ? (
            <p className="text-sm text-slate">Chargement...</p>
          ) : published.length === 0 ? (
            <Card className="flex items-center gap-3 p-5">
              <Check size={20} className="shrink-0 text-slate" />
              <p className="text-sm text-muted">
                Aucune publication pour le moment.
              </p>
            </Card>
          ) : (
            published.map((post) => (
              <Card key={post.id} className="flex flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs font-bold text-green">
                    {formatDate(new Date(post.publishedAt ?? post.createdAt))}
                  </p>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-sans text-xs text-ink2">
                    {post.platform}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm text-ink2">{post.content}</p>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
