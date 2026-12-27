"use client";

import { Check } from "lucide-react";
import { NiaButton } from "@/components/nia/button";
import { cn } from "@/lib/utils";

export function HabitCard({
  title,
  cue,
  timeOfDay,
  tinyVersion,
  status,
  type,
  onToggle,
  onTiny,
  onExpand,
}: {
  title: string;
  cue: string;
  timeOfDay: string;
  tinyVersion: string;
  status: "DONE" | "TINY" | null;
  type?: string;
  onToggle: () => void;
  onTiny: () => void;
  onExpand?: () => void;
}) {
  const done = status === "DONE" || status === "TINY";
  return (
    <article className="flex items-center gap-3 rounded-card border border-border bg-card p-4 shadow-nia">
      <button
        type="button"
        aria-pressed={done}
        aria-label={done ? `Undo ${title}` : `Mark ${title} done`}
        onClick={onToggle}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-full border-2 border-plum",
          done && "bg-plum text-cream",
        )}
      >
        {done ? <Check className="size-5" strokeWidth={1.8} /> : null}
      </button>
      <button type="button" className="min-w-0 flex-1 text-left" onClick={onExpand}>
        <p className={cn("font-semibold text-ink", done && "text-ink/50 line-through")}>{title}</p>
        <p className="text-sm text-ink/60">
          {cue} · {timeOfDay}
        </p>
        <p className="text-xs text-plum">Tap to see the chain</p>
      </button>
      {status === "TINY" ? (
        <span className="rounded-pill bg-butter px-3 py-1 text-xs font-semibold text-plum">TINY</span>
      ) : (
        <NiaButton variant="ghost" onClick={onTiny}>
          2-min version
        </NiaButton>
      )}
      {type === "gym" ? (
        <NiaButton variant="secondary" size="small">
          Open Coach
        </NiaButton>
      ) : null}
      <span className="sr-only">{tinyVersion}</span>
    </article>
  );
}
