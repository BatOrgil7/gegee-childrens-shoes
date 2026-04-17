import { Skeleton } from "@/components/ui/primitives";

export default function StoreLoading() {
  return (
    <div className="page-shell py-10">
      <Skeleton className="mb-8 h-16 w-72" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="playful-card p-4">
            <Skeleton className="aspect-square w-full rounded-[24px]" />
            <Skeleton className="mt-4 h-6 w-2/3" />
            <Skeleton className="mt-3 h-4 w-1/3" />
            <Skeleton className="mt-6 h-12 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
