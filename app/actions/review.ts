"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { run } from "@/lib/action";
import { streakFromSchedule } from "@/lib/streak";

function weekStart(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay();
  copy.setDate(copy.getDate() - day);
  return new Date(`${copy.toISOString().slice(0, 10)}T00:00:00.000Z`);
}

export async function getWeeklyReview() {
  return run(async () => {
    const user = await requireUser();
    const start = weekStart();
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const habits = await getPrisma().habit.findMany({
      where: { userId: user.id, isActive: true },
      include: { completions: { where: { date: { gte: start, lt: end } } } },
    });
    const journalCount = await getPrisma().journalEntry.count({
      where: { userId: user.id, date: { gte: start, lt: end } },
    });
    const bars = habits.map((habit) => {
      const scheduled = habit.daysOfWeek.length || 1;
      const done = habit.completions.filter((item) => item.status !== "MISSED").length;
      return {
        habitId: habit.id,
        title: habit.title,
        percent: Math.round((done / scheduled) * 100),
      };
    });
    const best = [...bars].sort((a, b) => b.percent - a.percent)[0] ?? null;
    const byDay = new Map<string, number>();
    for (const habit of habits) {
      for (const completion of habit.completions) {
        if (completion.status === "MISSED") continue;
        const key = completion.date.toISOString().slice(0, 10);
        byDay.set(key, (byDay.get(key) ?? 0) + 1);
      }
    }
    const bestDay = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    const streak = streakFromSchedule(
      [...byDay.keys()].map((date) => ({ date, status: "done" as const })),
    );
    const decision = await getPrisma().reviewDecision.findUnique({
      where: { userId_weekStart: { userId: user.id, weekStart: start } },
    });
    const weakest = [...bars].sort((a, b) => a.percent - b.percent)[0] ?? null;
    const suggestion =
      decision || !weakest || weakest.percent >= 70
        ? null
        : {
            habitId: weakest.habitId,
            changeType: "shrink" as const,
            reason: `${weakest.title} landed at ${weakest.percent}% this week. A smaller version will keep the streak kind.`,
            newValue: "Two quiet minutes toward this habit.",
          };
    return { bars, best, bestDay, journalCount, streak, suggestion, dismissed: Boolean(decision) };
  });
}

export async function acceptAdjustment(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        habitId: z.string(),
        changeType: z.enum(["shrink", "move_time", "change_days"]),
        newValue: z.string(),
      })
      .parse(input);
    const user = await requireUser();
    const habit = await getPrisma().habit.findFirst({
      where: { id: data.habitId, userId: user.id },
    });
    if (!habit) throw new Error("That habit is not yours.");
    const update =
      data.changeType === "shrink"
        ? { tinyVersion: data.newValue, title: data.newValue }
        : data.changeType === "move_time"
          ? { timeOfDay: data.newValue }
          : { daysOfWeek: data.newValue.split(",").map((value) => Number(value)) };
    await getPrisma().$transaction([
      getPrisma().habit.update({ where: { id: habit.id }, data: update }),
      getPrisma().reviewDecision.upsert({
        where: { userId_weekStart: { userId: user.id, weekStart: weekStart() } },
        create: { userId: user.id, weekStart: weekStart(), habitId: habit.id, accepted: true },
        update: { habitId: habit.id, accepted: true },
      }),
      getPrisma().notificationLog.create({
        data: {
          userId: user.id,
          habitId: habit.id,
          channel: "review",
          sentAt: new Date(),
        },
      }),
    ]);
    revalidatePath("/review");
    revalidatePath("/today");
    return { habitId: habit.id };
  });
}

export async function dismissAdjustment() {
  return run(async () => {
    const user = await requireUser();
    await getPrisma().reviewDecision.upsert({
      where: { userId_weekStart: { userId: user.id, weekStart: weekStart() } },
      create: { userId: user.id, weekStart: weekStart(), accepted: false },
      update: { accepted: false },
    });
    revalidatePath("/review");
    return { dismissed: true };
  });
}
