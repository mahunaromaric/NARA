import type { HTMLAttributes } from "react"

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${className}`}
      {...props}
    />
  )
}
