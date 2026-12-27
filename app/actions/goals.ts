"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { run } from "@/lib/action";

const draftSchema = z.object({
  focusAreaId: z.string(),
  title: z.string().min(2),
  approachTitle: z.string().min(2),
  whyItMatters: z.string().min(2),
  marchTarget: z.string().min(2),
  weeklyAction: z.string().min(2),
  obstacle: z.string().min(2),
  copingPlan: z.string().min(2),
  tinyHabit: z.string().min(2),
  cue: z.string().min(2),
  ifThenPlan: z.string().min(2),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
  timeOfDay: z.string().min(1),
  type: z.string().default("general"),
});

export async function createGoalWithHabit(input: unknown) {
  return run(async () => {
    const data = draftSchema.parse(input);
    const user = await requireUser();
    const area = await getPrisma().focusArea.findFirst({
      where: { id: data.focusAreaId, userId: user.id },
    });
    if (!area) throw new Error("That focus area is not yours.");
    const created = await getPrisma().$transaction(async (tx) => {
      const goal = await tx.goal.create({
        data: {
          userId: user.id,
          focusAreaId: area.id,
          title: data.title,
          approachTitle: data.approachTitle,
          whyItMatters: data.whyItMatters,
          marchTarget: data.marchTarget,
          weeklyAction: data.weeklyAction,
          obstacle: data.obstacle,
          copingPlan: data.copingPlan,
        },
      });
      const habit = await tx.habit.create({
        data: {
          goalId: goal.id,
          userId: user.id,
          title: data.tinyHabit,
          tinyVersion: data.tinyHabit,
          cue: data.cue,
          ifThenPlan: data.ifThenPlan,
          daysOfWeek: data.daysOfWeek,
          timeOfDay: data.timeOfDay,
          type: data.type,
        },
      });
      return { goal, habit };
    });
    revalidatePath("/plan/goals");
    revalidatePath("/today");
    return created;
  });
}

export async function updateGoal(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        goalId: z.string(),
        title: z.string().min(2).optional(),
        approachTitle: z.string().min(2).optional(),
        marchTarget: z.string().min(2).optional(),
        weeklyAction: z.string().min(2).optional(),
        obstacle: z.string().min(2).optional(),
        copingPlan: z.string().min(2).optional(),
        whyItMatters: z.string().min(2).optional(),
        shrinkCount: z.number().int().min(0).max(3).optional(),
      })
      .parse(input);
    const user = await requireUser();
    const goal = await getPrisma().goal.findFirst({
      where: { id: data.goalId, userId: user.id },
    });
    if (!goal) throw new Error("That goal is not yours.");
    const updated = await getPrisma().goal.update({
      where: { id: goal.id },
      data: {
        title: data.title,
        approachTitle: data.approachTitle,
        marchTarget: data.marchTarget,
        weeklyAction: data.weeklyAction,
        obstacle: data.obstacle,
        copingPlan: data.copingPlan,
        whyItMatters: data.whyItMatters,
        shrinkCount: data.shrinkCount,
      },
    });
    revalidatePath("/plan/goals");
    return updated;
  });
}

export async function updateHabit(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        habitId: z.string(),
        title: z.string().min(2).optional(),
        tinyVersion: z.string().min(2).optional(),
        cue: z.string().min(2).optional(),
        ifThenPlan: z.string().min(2).optional(),
        daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
        timeOfDay: z.string().optional(),
        type: z.string().optional(),
      })
      .parse(input);
    const user = await requireUser();
    const habit = await getPrisma().habit.findFirst({
      where: { id: data.habitId, userId: user.id },
    });
    if (!habit) throw new Error("That habit is not yours.");
    const updated = await getPrisma().habit.update({
      where: { id: habit.id },
      data: {
        title: data.title,
        tinyVersion: data.tinyVersion,
        cue: data.cue,
        ifThenPlan: data.ifThenPlan,
        daysOfWeek: data.daysOfWeek,
        timeOfDay: data.timeOfDay,
        type: data.type,
      },
    });
    revalidatePath("/plan/goals");
    revalidatePath("/today");
    return updated;
  });
}

export async function deactivateHabit(habitId: string) {
  return run(async () => {
    const user = await requireUser();
    const habit = await getPrisma().habit.findFirst({
      where: { id: habitId, userId: user.id },
    });
    if (!habit) throw new Error("That habit is not yours.");
    await getPrisma().habit.update({ where: { id: habit.id }, data: { isActive: false } });
    revalidatePath("/today");
    return { id: habit.id };
  });
}

export async function getPlan() {
  return run(async () => {
    const user = await requireUser();
    return getPrisma().goal.findMany({
      where: { userId: user.id, isActive: true },
      include: {
        focusArea: true,
        habits: { where: { isActive: true } },
      },
      orderBy: { createdAt: "asc" },
    });
  });
}
