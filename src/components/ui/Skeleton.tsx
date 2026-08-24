export function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`skeleton h-4 ${className}`} />
}

export function SkeletonCard({
  className = "",
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div
      className={`rounded-xl border border-border bg-white p-5 shadow-sm ${className}`}
    >
      {children}
    </div>
  )
}

export function SkeletonPageHeader() {
  return (
    <div className="mb-8 space-y-2">
      <SkeletonLine className="h-7 w-56" />
      <SkeletonLine className="h-4 w-80" />
    </div>
  )
}
