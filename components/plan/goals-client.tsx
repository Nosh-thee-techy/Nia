"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { ChatBubble } from "@/components/coach-nia/chat-bubble";
import { GoalCard } from "@/components/nia/goal-card";
import { Headline } from "@/components/nia/headline";
import { NiaButton } from "@/components/nia/button";
import { Skeleton } from "@/components/nia/skeleton";
import { Toast } from "@/components/nia/toast";
import { createGoalWithHabit, updateGoal } from "@/app/actions/goals";
import { track } from "@/lib/analytics";
import type { GoalDraft } from "@/lib/agent/tools";
import { useDemoState } from "@/lib/use-demo";

type Area = { id: string; type: string; captions: string[] };
type SavedGoal = {
  id: string;
  focus: string;
  title: string;
  marchTarget: string;
  weeklyAction: string;
  tinyHabit: string;
  ifThenPlan: string;
  obstacle: string;
  copingPlan: string;
  shrinkCount: number;
};

export function GoalsClient({
  live,
  areas,
  goals,
  reflection,
}: {
  live: boolean;
  areas: Area[];
  goals: SavedGoal[];
  reflection: string;
}) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, GoalDraft>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const demo = useDemoState();
  const localAreas = (demo.areas.length ? demo.areas : ["BODY"]).map((type) => ({
    id: `demo-${type.toLowerCase()}`,
    type,
    captions: demo.boards.find((board) => board.type === type)?.items.map((item) => item.caption) ?? [],
  }));
  const localReflection = live
    ? reflection
    : [demo.feelings.join(", "), demo.leaving].filter(Boolean).join(". Leaving: ");
  const visibleAreas = live ? areas : localAreas;

  async function draft(area: Area, previous?: GoalDraft, instruction?: string) {
    setLoading(area.id);
    try {
      const response = await fetch("/api/agent/goal-breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          focusArea: area.type,
          userGoal: `A kinder, steadier ${area.type.toLowerCase()} year`,
          moodCaptions: area.captions,
          reflection: localReflection,
          previousDraft: previous,
          instruction,
        }),
      });
      const json = (await response.json()) as { ok: boolean; data?: GoalDraft; error?: string };
      if (!json.ok || !json.data) throw new Error(json.error ?? "Coach Nia could not draft that.");
      setDrafts((current) => ({ ...current, [area.id]: json.data! }));
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Try the draft again.");
      setDrafts((current) => ({
        ...current,
        [area.id]: {
          approachGoal: `Move toward a steadier ${area.type.toLowerCase()}`,
          marchTarget: "By March, this feels normal.",
          weeklyAction: "One planned session each week.",
          tinyHabit: "A two-minute start.",
          cue: "After morning tea",
          ifThenPlan: "If I feel resistance, then I do the two-minute version.",
          obstacle: "A full day.",
          copingPlan: "Shrink it and still mark it done.",
          suggestedDays: [1, 3, 5],
          suggestedTime: "07:30",
        },
      }));
    } finally {
      setLoading(null);
    }
  }

  async function approve() {
    if (!live) {
      router.push("/plan/share");
      return;
    }
    for (const area of visibleAreas) {
      const draftValue = drafts[area.id];
      if (!draftValue) continue;
      const result = await createGoalWithHabit({
        focusAreaId: area.id,
        title: draftValue.approachGoal,
        approachTitle: draftValue.approachGoal,
        whyItMatters: localReflection || "This is the year I practice it.",
        marchTarget: draftValue.marchTarget,
        weeklyAction: draftValue.weeklyAction,
        obstacle: draftValue.obstacle,
        copingPlan: draftValue.copingPlan,
        tinyHabit: draftValue.tinyHabit,
        cue: draftValue.cue,
        ifThenPlan: draftValue.ifThenPlan,
        daysOfWeek: draftValue.suggestedDays,
        timeOfDay: draftValue.suggestedTime,
      });
      if (!result.ok) {
        setToast(result.error);
        return;
      }
    }
    await track("plan_approved");
    router.push("/plan/share");
  }

  return (
    <div className="pb-28">
      <Headline as="h2">Shrink the wish until it fits a Tuesday.</Headline>
      <div className="mt-6 space-y-8">
        {goals.map((goal) => (
          <GoalCard key={goal.id} {...goal} />
        ))}
        {visibleAreas.map((area) => {
          const draftValue = drafts[area.id];
          return (
            <section key={area.id} className="space-y-4">
              <div className="flex items-start gap-3">
                <CoachNiaAvatar size={56} />
                <ChatBubble from="nia">
                  Tell me the {area.type.toLowerCase()} life you want, and I will make it tiny.
                </ChatBubble>
              </div>
              {loading === area.id ? (
                <div>
                  <Skeleton className="h-48" />
                  <p className="mt-3 text-sm text-ink/60">Coach Nia is shrinking this properly...</p>
                </div>
              ) : null}
              {draftValue ? (
                <GoalCard
                  focus={area.type}
                  title={draftValue.approachGoal}
                  marchTarget={draftValue.marchTarget}
                  weeklyAction={draftValue.weeklyAction}
                  tinyHabit={draftValue.tinyHabit}
                  ifThenPlan={draftValue.ifThenPlan}
                  obstacle={draftValue.obstacle}
                  copingPlan={draftValue.copingPlan}
                />
              ) : (
                <NiaButton onClick={() => draft(area)}>Ask Coach Nia</NiaButton>
              )}
              {draftValue ? (
                <NiaButton
                  variant="secondary"
                  onClick={() => {
                    const saved = goals.find((goal) => goal.focus === area.type);
                    if (saved && saved.shrinkCount >= 3) {
                      setToast("That goal is already as small as it can go.");
                      return;
                    }
                    if (saved) void updateGoal({ goalId: saved.id, shrinkCount: saved.shrinkCount + 1 });
                    void draft(area, draftValue, "shrink");
                  }}
                >
                  Make it smaller
                </NiaButton>
              ) : null}
            </section>
          );
        })}
      </div>
      <div className="fixed inset-x-0 bottom-[72px] border-t border-border bg-cream/95 p-4 lg:bottom-0 lg:left-[240px]">
        <div className="mx-auto max-w-[1120px]">
          <NiaButton className="w-full" onClick={approve}>
            Approve my plan
          </NiaButton>
        </div>
      </div>
      {toast ? <Toast message={toast} tone="coral" onRetry={() => setToast("")} /> : null}
    </div>
  );
}
