export function StatBlock({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-card border border-border bg-card p-4 text-center shadow-nia">
      <p className="font-display text-[36px] leading-none text-plum">{value}</p>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink">{label}</p>
    </div>
  );
}
