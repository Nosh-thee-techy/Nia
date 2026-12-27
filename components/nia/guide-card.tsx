"use client";

import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { NiaButton } from "@/components/nia/button";
import { GUIDE_COPY, type GuideId } from "@/lib/guides";
import { persistGuideDismissal, useGuideSync, useGuideView } from "@/lib/use-guides";
import { cn } from "@/lib/utils";

export function GuideCard({
  id,
  className,
  tone = "cream",
}: {
  id: GuideId;
  className?: string;
  tone?: "cream" | "lilac";
}) {
  useGuideSync();
  const { ready, state } = useGuideView();
  const copy = GUIDE_COPY[id];

  if (!ready || state.dismissed[id]) return null;

  return (
    <aside
      role="note"
      aria-label={copy.title}
      className={cn(
        "rounded-card border border-border p-4 shadow-nia mb-2",
        tone === "lilac" ? "bg-lilac" : "bg-card",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <CoachNiaAvatar size={56} expression={copy.expression} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-[20px] leading-[26px] text-plum">{copy.title}</p>
          <p className="mt-1 text-sm leading-6 text-ink/80">{copy.body}</p>
          <p className="mt-2 text-sm leading-6 text-ink/70">{copy.next}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <NiaButton size="small" onClick={() => void persistGuideDismissal(id)}>
          Got it
        </NiaButton>
        <NiaButton variant="ghost" onClick={() => void persistGuideDismissal("all")}>
          Skip tips
        </NiaButton>
      </div>
    </aside>
  );
}
