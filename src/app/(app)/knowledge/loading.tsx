import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingKnowledge() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} className="p-5">
            <div className="flex items-center justify-between">
              <SkeletonLine className="w-32" />
              <div className="skeleton h-5 w-14 rounded-full" />
            </div>
            <div className="mt-3 space-y-2.5">
              <SkeletonLine />
              <SkeletonLine className="w-4/5" />
              <SkeletonLine className="w-1/2" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
