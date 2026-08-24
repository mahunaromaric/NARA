import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingCalendar() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <SkeletonCard className="p-6">
        <div className="flex items-center justify-between">
          <SkeletonLine className="h-6 w-36" />
          <div className="flex gap-2">
            <div className="skeleton h-8 w-8 rounded-lg" />
            <div className="skeleton h-8 w-8 rounded-lg" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="bg-white p-2">
              <div className="skeleton h-4 w-4 rounded" />
              {i % 7 === 2 && <div className="skeleton mt-1.5 h-3 w-full rounded-sm" />}
            </div>
          ))}
        </div>
      </SkeletonCard>
    </div>
  )
}
