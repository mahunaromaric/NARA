interface PageHeaderProps {
  eyebrow: string
  title: string
  description?: string
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-mono text-xs uppercase tracking-widest text-blue">
        {eyebrow}
      </p>
      <h1 className="text-3xl font-bold font-display text-ink">{title}</h1>
      {description && (
        <p className="text-muted mt-1">{description}</p>
      )}
    </div>
  )
}
