import { SkeletonCard, SkeletonLine, SkeletonPageHeader } from "@/components/ui/Skeleton"

export default function LoadingCreate() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <SkeletonPageHeader />
      <SkeletonCard className="flex flex-col gap-4 p-6">
        <div className="space-y-2">
          <SkeletonLine className="w-20" />
          <div className="skeleton h-10 rounded-lg" />
        </div>
        <div className="space-y-2">
          <SkeletonLine className="w-24" />
          <div className="skeleton h-10 rounded-lg" />
        </div>
        <div className="space-y-2">
          <SkeletonLine className="w-28" />
          <div className="skeleton h-28 rounded-lg" />
        </div>
      </SkeletonCard>
      <SkeletonCard className="p-5">
        <div className="skeleton h-40 rounded-lg" />
      </SkeletonCard>
    </div>
  )
}
