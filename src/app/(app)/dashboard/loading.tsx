import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingDashboard() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10">
      <SkeletonPageHeader />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonCard key={i} className="p-6">
            <div className="flex items-center gap-3">
              <div className="skeleton h-5 w-5 rounded-md" />
              <SkeletonLine className="w-24" />
            </div>
            <SkeletonLine className="mt-4 h-7 w-12" />
          </SkeletonCard>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} className="p-6">
            <SkeletonLine className="w-32" />
            <div className="mt-4 space-y-2.5">
              <SkeletonLine />
              <SkeletonLine className="w-4/5" />
              <SkeletonLine className="w-3/5" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
