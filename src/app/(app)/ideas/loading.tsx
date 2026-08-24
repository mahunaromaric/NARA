import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingIdeas() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <div className="flex flex-col gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} className="p-5">
            <div className="flex items-start gap-3">
              <div className="skeleton h-5 w-5 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2.5">
                <SkeletonLine />
                <SkeletonLine className="w-3/4" />
              </div>
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
