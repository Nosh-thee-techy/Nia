"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { HabitCard } from "@/components/nia/habit-card";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { QuickReplies } from "@/components/nia/quick-replies";
import { SunriseProgress } from "@/components/nia/sunrise-progress";
import { Toast } from "@/components/nia/toast";
import { toggleCompletion } from "@/app/actions/habits";
import { track } from "@/lib/analytics";

type Habit = {
  id: string;
  title: string;
  tinyVersion: string;
  cue: string;
  timeOfDay: string;
  type: string;
  completion: null | { status: "DONE" | "TINY" };
};

export function TodayClient({
  live,
  name,
  habits: initial,
  streak,
  journaledToday,
  coachLine,
}: {
  live: boolean;
  name: string;
  habits: Habit[];
  streak: number;
  journaledToday: boolean;
  coachLine: string;
}) {
  const [habits, setHabits] = useState(initial);
  const [line, setLine] = useState(coachLine);
  const [toast, setToast] = useState("");
  const done = habits.filter((habit) => habit.completion).length;
  const allDone = habits.length > 0 && done === habits.length;
  const date = useMemo(
    () =>
      new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    [],
  );

  async function mark(id: string, status: "DONE" | "TINY" | null) {
    const previous = habits;
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, completion: status ? { status } : null } : habit,
      ),
    );
    if (!live) return;
    const result = await toggleCompletion({ habitId: id, status });
    if (!result.ok) {
      setHabits(previous);
      setToast(result.error);
      return;
    }
    if (status) await track("habit_done");
  }

  return (
    <div className="pb-8">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">{date}</p>
      <Headline as="h2" className="mt-2">
        Good morning, <ItalicWord>{name}</ItalicWord>.
      </Headline>
      <div className="mt-6 flex items-start gap-3 rounded-card bg-lilac p-4">
        <CoachNiaAvatar size={40} />
        <div className="flex-1">
          <p className="text-ink">{line}</p>
          <div className="mt-3">
            <QuickReplies
              items={["I'm tired", "I did it", "Make today smaller"]}
              onPick={(value) => {
                if (value === "I'm tired") setLine("Then we only do the two-minute version.");
                if (value === "I did it") setLine("Good. Keep the promise small and true.");
                if (value === "Make today smaller") setLine("Today is tiny versions only. That still counts.");
              }}
            />
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-4">
        <div className="flex-1">
          <SunriseProgress value={done} total={habits.length || 1} />
        </div>
        <div className="inline-flex size-14 items-center justify-center rounded-full bg-butter text-plum">
          <Flame className="size-5" strokeWidth={1.8} />
          <span className="ml-1 font-semibold">{streak}</span>
        </div>
      </div>
      <div className="mt-6 space-y-3">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            title={habit.title}
            cue={habit.cue}
            timeOfDay={habit.timeOfDay}
            tinyVersion={habit.tinyVersion}
            status={habit.completion?.status ?? null}
            type={habit.type}
            onToggle={() => mark(habit.id, habit.completion ? null : "DONE")}
            onTiny={() => mark(habit.id, "TINY")}
          />
        ))}
      </div>
      {allDone ? (
        <div className="mt-8 rounded-arch bg-butter px-6 py-10 text-center">
          <Headline as="h2">Intention, kept.</Headline>
          <p className="mt-3 font-hand text-[20px] -rotate-2 text-plum">proud of you</p>
          <div className="mt-6">
            <Link href="/journal">
              <NiaButton>Journal tonight</NiaButton>
            </Link>
          </div>
        </div>
      ) : null}
      {!journaledToday ? (
        <div className="mt-8 rounded-card bg-plum p-5 text-cream">
          <p>Evening is a good time to write one honest line.</p>
          <Link href="/journal" className="mt-3 inline-block underline underline-offset-4">
            Open the journal
          </Link>
        </div>
      ) : null}
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
