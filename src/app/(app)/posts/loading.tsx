import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingPosts() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} className="p-4 text-center">
            <SkeletonLine className="mx-auto w-10" />
            <SkeletonLine className="mx-auto mt-2 w-16" />
          </SkeletonCard>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} className="p-5">
            <div className="flex items-center justify-between">
              <SkeletonLine className="w-24" />
              <div className="skeleton h-6 w-20 rounded-full" />
            </div>
            <div className="mt-4 space-y-2.5">
              <SkeletonLine />
              <SkeletonLine className="w-5/6" />
              <SkeletonLine className="w-2/3" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
