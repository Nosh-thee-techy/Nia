import { Skeleton } from "@/components/nia/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1120px] space-y-4 px-5 py-12">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </div>
  );
}
