"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { run } from "@/lib/action";
import { streakFromSchedule } from "@/lib/streak";

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export async function getTodayHabits(day = new Date().getDay()) {
  return run(async () => {
    const user = await requireUser();
    const today = new Date(`${dateKey()}T00:00:00.000Z`);
    const habits = await getPrisma().habit.findMany({
      where: { userId: user.id, isActive: true, daysOfWeek: { has: day } },
      include: {
        completions: { where: { date: today } },
        goal: { include: { focusArea: true } },
      },
      orderBy: { timeOfDay: "asc" },
    });
    return habits.map((habit) => ({
      ...habit,
      completion: habit.completions[0] ?? null,
    }));
  });
}

export async function toggleCompletion(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        habitId: z.string(),
        status: z.enum(["DONE", "TINY"]).nullable(),
        date: z.string().optional(),
      })
      .parse(input);
    const user = await requireUser();
    const habit = await getPrisma().habit.findFirst({
      where: { id: data.habitId, userId: user.id },
    });
    if (!habit) throw new Error("That habit is not yours.");
    const date = new Date(`${data.date ?? dateKey()}T00:00:00.000Z`);
    if (!data.status) {
      await getPrisma().habitCompletion.deleteMany({
        where: { habitId: habit.id, userId: user.id, date },
      });
    } else {
      await getPrisma().habitCompletion.upsert({
        where: { habitId_date: { habitId: habit.id, date } },
        create: { habitId: habit.id, userId: user.id, date, status: data.status },
        update: { status: data.status },
      });
      await getPrisma().checkIn.create({
        data: {
          userId: user.id,
          habitId: habit.id,
          date,
          kind: "habit",
          status: data.status,
        },
      });
    }
    revalidatePath("/today");
    return { habitId: habit.id, status: data.status };
  });
}

export async function getStreak() {
  return run(async () => {
    const user = await requireUser();
    const habits = await getPrisma().habit.findMany({
      where: { userId: user.id, isActive: true },
      include: { completions: true },
    });
    const days = new Map<string, "done" | "tiny" | "missed" | "off">();
    const today = new Date();
    for (let offset = 60; offset >= 0; offset -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const key = dateKey(date);
      const weekday = date.getDay();
      const due = habits.filter((habit) => habit.daysOfWeek.includes(weekday));
      if (due.length === 0) {
        days.set(key, "off");
        continue;
      }
      const statuses = due.map((habit) => {
        const match = habit.completions.find(
          (item) => item.date.toISOString().slice(0, 10) === key,
        );
        return match?.status ?? "MISSED";
      });
      if (statuses.every((status) => status === "DONE" || status === "TINY")) {
        days.set(key, statuses.every((status) => status === "DONE") ? "done" : "tiny");
      } else {
        days.set(key, "missed");
      }
    }
    const streak = streakFromSchedule(
      [...days.entries()].map(([date, status]) => ({ date, status })),
    );
    return { streak };
  });
}
