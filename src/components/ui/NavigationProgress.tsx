"use client"

import { useLinkStatus } from "next/link"

export function NavigationProgress() {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return (
    <span
      aria-hidden
      className="fixed inset-x-0 top-0 z-50 block h-0.5 overflow-hidden"
    >
      <span className="nav-progress block h-full w-full bg-blue" />
    </span>
  )
}
