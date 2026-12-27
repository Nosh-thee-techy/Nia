"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Flame } from "lucide-react";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { GuideCard } from "@/components/nia/guide-card";
import { HabitCard } from "@/components/nia/habit-card";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { QuickReplies } from "@/components/nia/quick-replies";
import { SunriseProgress } from "@/components/nia/sunrise-progress";
import { Toast } from "@/components/nia/toast";
import { toggleCompletion } from "@/app/actions/habits";
import { track } from "@/lib/analytics";
import { readDemo, writeDemo } from "@/lib/demo-store";
import { useDemoState } from "@/lib/use-demo";

type Chain = {
  visionCaption: string;
  yearlyProof: string;
  twelveWeekGoal: string;
  weeklyAction: string;
  dailyTinyHabit: string;
  cue: string;
  ifThenPlan: string;
};

type Habit = {
  id: string;
  title: string;
  tinyVersion: string;
  cue: string;
  timeOfDay: string;
  type: string;
  visionImage?: string | null;
  chain?: Chain | null;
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
  const [liveHabits, setLiveHabits] = useState(initial);
  const [line, setLine] = useState(coachLine);
  const [toast, setToast] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const demo = useDemoState();
  const todayKey = new Date().toISOString().slice(0, 10);
  const wroteToday = live ? journaledToday : demo.journal.some((entry) => entry.date === todayKey);
  const demoHabits: Habit[] =
    demo.chains.length > 0
      ? demo.chains.map((chain, index) => ({
          id: `habit-${index + 1}`,
          title: chain.dailyTinyHabit,
          tinyVersion: chain.dailyTinyHabit,
          cue: chain.cue,
          timeOfDay: "07:30",
          type: "general",
          visionImage: chain.visionImage,
          chain,
          completion: demo.habits[`habit-${index + 1}`] ? { status: demo.habits[`habit-${index + 1}`]! } : null,
        }))
      : initial.map((habit) => {
          const status = demo.habits[habit.id];
          return { ...habit, completion: status ? { status } : habit.completion };
        });
  const habits = live
    ? liveHabits
    : demoHabits.map((habit) => {
        const status = demo.habits[habit.id];
        return { ...habit, completion: status ? { status } : habit.completion };
      });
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
    const previous = liveHabits;
    if (live) {
      setLiveHabits((current) =>
        current.map((habit) =>
          habit.id === id ? { ...habit, completion: status ? { status } : null } : habit,
        ),
      );
    }
    if (!live) {
      writeDemo({ habits: { ...readDemo().habits, [id]: status } });
      return;
    }
    const result = await toggleCompletion({ habitId: id, status });
    if (!result.ok) {
      setLiveHabits(previous);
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
      <GuideCard id="today" className="mt-6" tone="lilac" />
      <div className="mt-6 flex items-start gap-3 rounded-card bg-lilac p-4">
        <CoachNiaAvatar size={40} expression="listening" />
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
      <p className="mt-3 text-sm text-ink/60">Miss once if you must. Never twice. The two-minute version is always here.</p>
      <div className="mt-6 space-y-3">
        {habits.map((habit) => (
          <div key={habit.id}>
            <HabitCard
              title={habit.title}
              cue={habit.cue}
              timeOfDay={habit.timeOfDay}
              tinyVersion={habit.tinyVersion}
              status={habit.completion?.status ?? null}
              type={habit.type}
              onToggle={() => mark(habit.id, habit.completion ? null : "DONE")}
              onTiny={() => mark(habit.id, "TINY")}
              onExpand={() => setOpenId(openId === habit.id ? null : habit.id)}
            />
            {openId === habit.id ? (
              <div className="mt-2 rounded-card bg-lilac p-4">
                {habit.visionImage ? (
                  <Image
                    src={habit.visionImage}
                    alt={habit.chain?.visionCaption || "Vision"}
                    width={240}
                    height={300}
                    className="mx-auto rounded-arch"
                  />
                ) : null}
                <p className="mt-3 font-hand text-[20px] text-plum">{habit.chain?.visionCaption}</p>
                <p className="mt-2 text-sm">Year: {habit.chain?.yearlyProof}</p>
                <p className="text-sm">12 weeks: {habit.chain?.twelveWeekGoal}</p>
                <p className="text-sm">Week: {habit.chain?.weeklyAction}</p>
                <p className="text-sm">If-then: {habit.chain?.ifThenPlan}</p>
              </div>
            ) : null}
          </div>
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
      {!wroteToday ? (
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
