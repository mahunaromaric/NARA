import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react"

const BASE_CLASS =
  "w-full rounded-lg border border-border bg-white px-4 py-2.5 text-ink2 placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-shadow"

interface LabelProps {
  label: string
  children: React.ReactNode
}

function Label({ label, children }: LabelProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink2">{label}</span>
      {children}
    </label>
  )
}

export function Input({
  label,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  const input = <input className={`${BASE_CLASS} ${className}`} {...props} />
  return label ? <Label label={label}>{input}</Label> : input
}

export function Textarea({
  label,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  const textarea = (
    <textarea className={`${BASE_CLASS} ${className}`} {...props} />
  )
  return label ? <Label label={label}>{textarea}</Label> : textarea
}

export function Select({
  label,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const select = (
    <select className={`${BASE_CLASS} ${className}`} {...props}>
      {children}
    </select>
  )
  return label ? <Label label={label}>{select}</Label> : select
}
