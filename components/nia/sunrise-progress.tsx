export function SunriseProgress({
  value,
  total,
}: {
  value: number;
  total: number;
}) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-2.5 flex-1 rounded-pill bg-lilac">
        <div className="h-full rounded-pill bg-plum" style={{ width: `${percent}%` }} />
        <span
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-butter"
          style={{ left: `${percent}%` }}
        />
      </div>
      <p className="text-sm text-ink/60">
        {value} of {total} done
      </p>
    </div>
  );
}
