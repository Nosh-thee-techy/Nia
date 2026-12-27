"use client";

export function JournalCard({
  date,
  moodTags,
  summary,
  open,
  onToggle,
}: {
  date: string;
  moodTags: string[];
  summary: string;
  open?: boolean;
  onToggle?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full rounded-card border border-border bg-card p-4 text-left shadow-nia"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">{date}</p>
        <div className="flex gap-1">
          {moodTags.map((tag) => (
            <span key={tag} className="size-2 rounded-full bg-coral" title={tag} />
          ))}
        </div>
      </div>
      <p className={`mt-2 text-sm text-ink/70 ${open ? "" : "line-clamp-2"}`}>{summary}</p>
    </button>
  );
}
