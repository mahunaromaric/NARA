import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface BackLinkProps {
  href?: string
  label?: string
}

export function BackLink({ href = "/dashboard", label = "Tableau de bord" }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-blue"
    >
      <ArrowLeft size={15} />
      {label}
    </Link>
  )
}
