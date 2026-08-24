import type { ButtonHTMLAttributes } from "react"

type Variant = "primary" | "outline" | "ghost" | "danger"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-blue text-white hover:bg-bluedark font-display",
  outline:
    "border border-border bg-white text-ink2 hover:border-blue hover:text-blue font-display",
  ghost:
    "text-muted hover:text-blue hover:bg-bluelight",
  danger:
    "text-red-500 hover:text-red-700",
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
