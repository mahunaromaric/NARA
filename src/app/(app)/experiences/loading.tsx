import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingExperiences() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <SkeletonCard className="flex flex-col gap-4 p-6">
        <SkeletonLine className="w-32" />
        <div className="skeleton h-10 rounded-lg" />
        <div className="skeleton h-20 rounded-lg" />
        <div className="skeleton h-20 rounded-lg" />
      </SkeletonCard>
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} className="p-6">
            <SkeletonLine className="h-5 w-48" />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <SkeletonLine className="w-28" />
                <SkeletonLine className="w-full" />
                <SkeletonLine className="w-4/5" />
              </div>
              <div className="space-y-2">
                <SkeletonLine className="w-24" />
                <SkeletonLine className="w-full" />
                <SkeletonLine className="w-3/5" />
              </div>
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
