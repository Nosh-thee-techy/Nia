"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { StatBlock } from "@/components/nia/stat-block";
import { Toast } from "@/components/nia/toast";
import { acceptAdjustment, dismissAdjustment } from "@/app/actions/review";
import { useDemoState } from "@/lib/use-demo";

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
  const demo = useDemoState();
  const [toast, setToast] = useState("");
  const [closed, setClosed] = useState(false);
  const [shrunk, setShrunk] = useState(false);
  const demoBars =
    !live && demo.chains.length
      ? demo.chains.map((chain, index) => ({
          habitId: `habit-${index + 1}`,
          title: chain.dailyTinyHabit,
          percent: demo.habits[`habit-${index + 1}`] ? 100 : 20,
        }))
      : bars;
  const demoSuggestion =
    !live && demo.chains[0]
      ? {
          habitId: "habit-1",
          changeType: "shrink" as const,
          reason: `${demo.chains[0].dailyTinyHabit} can stay kind. Keep the two-minute version for ${demo.chains[0].obstacle || "the hard day"}.`,
          newValue: demo.chains[0].dailyTinyHabit,
        }
      : suggestion;
  const visibleBars = live ? bars : demoBars;
  const baseSuggestion = live ? suggestion : demoSuggestion;
  const localSuggestion =
    shrunk && baseSuggestion
      ? {
          ...baseSuggestion,
          reason: "Then we only put on shoes. That still counts.",
          newValue: "Put on shoes.",
        }
      : baseSuggestion;
  const openSuggestion = Boolean(localSuggestion) && !closed;
  const completion = visibleBars.length
    ? Math.round(visibleBars.reduce((sum, bar) => sum + bar.percent, 0) / visibleBars.length)
    : 0;
  const best = [...visibleBars].sort((a, b) => b.percent - a.percent)[0];
  const journalDays = live ? journalCount : demo.journal.length || journalCount;

  return (
    <div>
      <Headline as="h2">
        Sunday <ItalicWord>reset</ItalicWord>.
      </Headline>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <StatBlock value={`${completion}%`} label="Completion" />
        <StatBlock value={streak} label="Streak" />
        <StatBlock value={journalDays} label="Journal days" />
      </div>
      <div className="mt-8 space-y-4">
        {visibleBars.map((bar) => (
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
      {openSuggestion && localSuggestion ? (
        <div className="mt-8 rounded-card bg-plum p-5 text-cream">
          <div className="flex items-start gap-3">
            <CoachNiaAvatar size={40} />
            <p>{localSuggestion.reason}</p>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <NiaButton
              variant="butter"
              onClick={async () => {
                if (!live) {
                  setClosed(true);
                  setToast("Adjustment saved on this device.");
                  return;
                }
                const result = await acceptAdjustment(localSuggestion);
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
                if (!live) {
                  setClosed(true);
                  return;
                }
                const result = await dismissAdjustment();
                if (!result.ok) setToast(result.error);
                else router.refresh();
              }}
            >
              Keep as is
            </NiaButton>
            <NiaButton
              variant="ghost"
              className="text-cream"
              onClick={() => setShrunk(true)}
            >
              Make it even smaller
            </NiaButton>
          </div>
        </div>
      ) : null}
      <p className="mt-6 text-sm text-ink/60">Best day: {bestDay ?? "still becoming"}</p>
      <p className="mt-2 text-sm text-ink/60">
        Streaks forgive a slip. Never miss twice. Every 12 weeks we reset the quarter. Wheel re-score waits for June and December.
      </p>
      {(new Date().getMonth() === 5 || new Date().getMonth() === 11) ? (
        <p className="mt-2 text-sm text-plum">This is a wheel month. Score the eight slices again when you are ready.</p>
      ) : null}
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
