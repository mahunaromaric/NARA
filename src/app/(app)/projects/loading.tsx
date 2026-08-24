import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingProjects() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} className="p-6">
            <div className="flex items-center justify-between">
              <SkeletonLine className="h-5 w-40" />
              <SkeletonLine className="w-16" />
            </div>
            <div className="mt-4 space-y-2.5">
              <SkeletonLine />
              <SkeletonLine className="w-5/6" />
            </div>
            <div className="mt-4 flex gap-2">
              <div className="skeleton h-6 w-20 rounded-full" />
              <div className="skeleton h-6 w-16 rounded-full" />
              <div className="skeleton h-6 w-24 rounded-full" />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  )
}
