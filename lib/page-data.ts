import { requireOnboardedUser, requireSignedInUser } from "@/lib/session";
import { getPrisma } from "@/lib/db";
import { mockHabits, mockUser } from "@/lib/mock";

export async function loadOnboardedContext() {
  const user = await requireOnboardedUser();
  if (!user) {
    return {
      live: false as const,
      user: mockUser,
    };
  }
  return { live: true as const, user };
}

export async function loadSignedInContext() {
  const user = await requireSignedInUser();
  if (!user) {
    return { live: false as const, user: mockUser };
  }
  return { live: true as const, user };
}

export async function loadTodayData() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return {
      live: false as const,
      name: context.user.name,
      habits: mockHabits,
      streak: 6,
      journaledToday: false,
      coachLine: "Start small. A two-minute version still counts.",
    };
  }

  const prisma = getPrisma();
  const today = new Date();
  const date = new Date(`${today.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const habits = await prisma.habit.findMany({
    where: {
      userId: context.user.id,
      isActive: true,
      daysOfWeek: { has: today.getDay() },
    },
    include: { completions: { where: { date } } },
    orderBy: { timeOfDay: "asc" },
  });
  const lastJournal = await prisma.journalEntry.findFirst({
    where: { userId: context.user.id },
    orderBy: { createdAt: "desc" },
  });
  const journaledToday = await prisma.journalEntry.count({
    where: { userId: context.user.id, date },
  });

  return {
    live: true as const,
    name: context.user.name ?? "friend",
    habits: habits.map((habit) => ({
      id: habit.id,
      title: habit.title,
      tinyVersion: habit.tinyVersion,
      cue: habit.cue,
      timeOfDay: habit.timeOfDay,
      type: habit.type,
      completion: habit.completions[0]
        ? { status: habit.completions[0].status as "DONE" | "TINY" }
        : null,
    })),
    streak: 0,
    journaledToday: journaledToday > 0,
    coachLine: lastJournal?.summary
      ? `Yesterday you wrote: ${lastJournal.summary}`
      : "One tiny habit is enough to begin.",
  };
}
