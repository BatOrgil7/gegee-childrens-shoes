import { Skeleton } from "@/components/ui/primitives";

export default function AdminLoading() {
  return (
    <div className="page-shell py-10">
      <Skeleton className="mb-8 h-16 w-80" />
      <div className="grid gap-5 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36 w-full rounded-[28px]" />
        ))}
      </div>
      <Skeleton className="mt-8 h-[420px] w-full rounded-[32px]" />
    </div>
  );
}
