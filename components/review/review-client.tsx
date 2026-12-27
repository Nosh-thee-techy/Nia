"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { StatBlock } from "@/components/nia/stat-block";
import { Toast } from "@/components/nia/toast";
import { acceptAdjustment, dismissAdjustment } from "@/app/actions/review";

export function ReviewClient({
  live,
  bars,
  bestDay,
  journalCount,
  streak,
  suggestion,
}: {
  live: boolean;
  bars: { habitId: string; title: string; percent: number }[];
  bestDay: string | null;
  journalCount: number;
  streak: number;
  suggestion: {
    habitId: string;
    changeType: "shrink" | "move_time" | "change_days";
    reason: string;
    newValue: string;
  } | null;
}) {
  const router = useRouter();
  const [toast, setToast] = useState("");
  const completion = bars.length
    ? Math.round(bars.reduce((sum, bar) => sum + bar.percent, 0) / bars.length)
    : 0;
  const best = [...bars].sort((a, b) => b.percent - a.percent)[0];

  return (
    <div>
      <Headline as="h2">
        Sunday <ItalicWord>reset</ItalicWord>.
      </Headline>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <StatBlock value={`${completion}%`} label="Completion" />
        <StatBlock value={streak} label="Streak" />
        <StatBlock value={journalCount} label="Journal days" />
      </div>
      <div className="mt-8 space-y-4">
        {bars.map((bar) => (
          <div key={bar.habitId}>
            <div className="mb-2 flex justify-between text-sm">
              <span>{bar.title}</span>
              <span>{bar.percent}%</span>
            </div>
            <div className="h-3 rounded-pill bg-lilac">
              <div
                className={`h-full rounded-pill ${best?.habitId === bar.habitId ? "border border-plum bg-butter" : "bg-plum"}`}
                style={{ width: `${bar.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      {suggestion ? (
        <div className="mt-8 rounded-card bg-plum p-5 text-cream">
          <div className="flex items-start gap-3">
            <CoachNiaAvatar size={40} />
            <p>{suggestion.reason}</p>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <NiaButton
              variant="butter"
              onClick={async () => {
                if (!live) return;
                const result = await acceptAdjustment(suggestion);
                if (!result.ok) setToast(result.error);
                else router.refresh();
              }}
            >
              Accept adjustment
            </NiaButton>
            <NiaButton
              variant="secondary"
              className="border-cream text-cream"
              onClick={async () => {
                if (!live) return;
                const result = await dismissAdjustment();
                if (!result.ok) setToast(result.error);
                else router.refresh();
              }}
            >
              Keep as is
            </NiaButton>
            <NiaButton variant="ghost" className="text-cream">
              Make it even smaller
            </NiaButton>
          </div>
        </div>
      ) : null}
      <p className="mt-6 text-sm text-ink/60">Best day: {bestDay ?? "still becoming"}</p>
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
