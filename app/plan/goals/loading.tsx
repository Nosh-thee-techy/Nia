import { Skeleton } from "@/components/nia/skeleton";

export default function Loading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-48" />
    </div>
  );
}
