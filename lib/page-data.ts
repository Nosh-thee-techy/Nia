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
    include: {
      completions: { where: { date } },
      goal: { include: { chain: true, focusArea: true } },
    },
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
      visionImage: habit.visionImage ?? habit.goal.focusArea.outcomeImage,
      chain: habit.goal.chain
        ? {
            visionCaption: habit.goal.chain.visionCaption,
            yearlyProof: habit.goal.chain.yearlyProof,
            twelveWeekGoal: habit.goal.chain.twelveWeekGoal,
            weeklyAction: habit.goal.chain.weeklyAction,
            dailyTinyHabit: habit.goal.chain.dailyTinyHabit,
            cue: habit.goal.chain.cue,
            ifThenPlan: habit.goal.chain.ifThenPlan,
          }
        : null,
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

export async function loadPlanData() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return { live: false as const, boards: [], chains: [], wordOfYear: "Becoming" };
  }
  const prisma = getPrisma();
  const [areas, chains] = await Promise.all([
    prisma.focusArea.findMany({
      where: { userId: context.user.id },
      orderBy: { priority: "asc" },
      include: { board: { include: { items: { orderBy: { sortOrder: "asc" } } } } },
    }),
    prisma.goalChain.findMany({
      where: { userId: context.user.id },
      include: { focusArea: true },
    }),
  ]);
  return {
    live: true as const,
    wordOfYear: context.user.wordOfYear,
    boards: areas.map((area) => ({
      id: area.id,
      type: area.type,
      outcomeImage: area.outcomeImage,
      processImage: area.processImage,
      caption: area.caption,
      obstacle: area.obstacle,
      items: (area.board?.items ?? []).map((item) => ({
        id: item.id,
        imageUrl: item.imageUrl,
        caption: item.caption,
      })),
    })),
    chains: chains.map((chain) => ({
      focus: chain.focusArea.type,
      visionCaption: chain.visionCaption,
      yearlyProof: chain.yearlyProof,
      twelveWeekGoal: chain.twelveWeekGoal,
      monthlyGoal: chain.monthlyGoal,
      weeklyAction: chain.weeklyAction,
      dailyTinyHabit: chain.dailyTinyHabit,
      cue: chain.cue,
      ifThenPlan: chain.ifThenPlan,
      obstacle: chain.obstacle,
      visionImage: chain.focusArea.outcomeImage,
    })),
  };
}
