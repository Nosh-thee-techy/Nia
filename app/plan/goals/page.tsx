import { GoalsClient } from "@/components/plan/goals-client";
import { getPlan } from "@/app/actions/goals";
import { getBoards } from "@/app/actions/mood-board";
import { loadOnboardedContext } from "@/lib/page-data";

export default async function GoalsPage() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return (
      <GoalsClient
        live={false}
        areas={[{ id: "demo-body", type: "BODY", captions: ["A walk that feels kind"] }]}
        goals={[]}
        reflection=""
      />
    );
  }
  const [plan, boards] = await Promise.all([getPlan(), getBoards()]);
  return (
    <GoalsClient
      live
      reflection={context.user.reflection ?? ""}
      areas={
        boards.ok
          ? boards.data.map((area) => ({
              id: area.id,
              type: area.type,
              captions: area.board?.items.map((item) => item.caption).filter(Boolean) ?? [],
            }))
          : []
      }
      goals={
        plan.ok
          ? plan.data.map((goal) => ({
              id: goal.id,
              focus: goal.focusArea.type,
              title: goal.approachTitle,
              marchTarget: goal.marchTarget,
              weeklyAction: goal.weeklyAction,
              tinyHabit: goal.habits[0]?.tinyVersion ?? "",
              ifThenPlan: goal.habits[0]?.ifThenPlan ?? "",
              obstacle: goal.obstacle,
              copingPlan: goal.copingPlan,
              shrinkCount: goal.shrinkCount,
            }))
          : []
      }
    />
  );
}
