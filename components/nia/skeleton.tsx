export function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-card bg-lilac/60 ${className ?? "h-24"}`} />;
}
