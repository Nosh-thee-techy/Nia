"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { encryptPrivateText } from "@/lib/encryption";
import { run } from "@/lib/action";
import { FOCUS_TYPES } from "@/lib/focus";
import { WHEEL_SLICES } from "@/lib/wheel";

const answerSchema = z.object({
  screenKey: z.string().min(2).max(40),
  payload: z.unknown(),
  skipped: z.boolean().optional(),
  phase: z.string().optional(),
  step: z.number().int().optional(),
});

export async function saveReflectionAnswer(input: unknown) {
  return run(async () => {
    const data = answerSchema.parse(input);
    const user = await requireUser();
    const prisma = getPrisma();
    const encrypted = encryptPrivateText(JSON.stringify(data.payload ?? {}));
    await prisma.reflectionAnswer.upsert({
      where: { userId_screenKey: { userId: user.id, screenKey: data.screenKey } },
      create: {
        userId: user.id,
        screenKey: data.screenKey,
        payloadEncrypted: encrypted,
        skipped: Boolean(data.skipped),
      },
      update: {
        payloadEncrypted: encrypted,
        skipped: Boolean(data.skipped),
      },
    });
    await prisma.user.update({
      where: { id: user.id },
      data: {
        onboardingPhase: data.phase ?? user.onboardingPhase,
        onboardingStep: data.step ?? user.onboardingStep,
        reflectionEncrypted: encryptPrivateText(JSON.stringify({ last: data.screenKey })),
      },
    });
    return { screenKey: data.screenKey };
  });
}

export async function saveWheelScores(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        year: z.number().int(),
        scores: z.record(z.string(), z.number().int().min(1).max(10)),
        labels: z.record(z.string(), z.string()).optional(),
      })
      .parse(input);
    const user = await requireUser();
    const prisma = getPrisma();
    await prisma.$transaction(async (tx) => {
      for (const slice of WHEEL_SLICES) {
        const score = data.scores[slice];
        if (!score) continue;
        await tx.wheelScore.upsert({
          where: { userId_year_slice: { userId: user.id, year: data.year, slice } },
          create: {
            userId: user.id,
            year: data.year,
            slice,
            score,
            label: data.labels?.[slice],
          },
          update: { score, label: data.labels?.[slice] },
        });
      }
      await tx.user.update({
        where: { id: user.id },
        data: { lastWheelYear: data.year },
      });
    });
    return { year: data.year };
  });
}

export async function saveCalendarCounts(input: unknown) {
  return run(async () => {
    // Privacy: persist category counts only. Never titles, names, or locations.
    const data = z
      .object({
        gym: z.number().int().min(0).default(0),
        work_late: z.number().int().min(0).default(0),
        travel: z.number().int().min(0).default(0),
        rest_blocked: z.number().int().min(0).default(0),
      })
      .parse(input);
    const user = await requireUser();
    await getPrisma().user.update({
      where: { id: user.id },
      data: { calendarCounts: data },
    });
    return data;
  });
}

export async function saveAiMemory(memory: unknown) {
  return run(async () => {
    const user = await requireUser();
    await getPrisma().aiProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, memory: memory as object },
      update: { memory: memory as object },
    });
    return { saved: true };
  });
}

export async function saveFocusBoard(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        areas: z
          .array(
            z.object({
              type: z.enum(FOCUS_TYPES),
              outcomeImage: z.string().optional(),
              processImage: z.string().optional(),
              caption: z.string().optional(),
              obstacle: z.string().optional(),
              wordOfYear: z.string().optional(),
              feelingChips: z.array(z.string()).optional(),
            }),
          )
          .min(1)
          .max(3),
      })
      .parse(input);
    const user = await requireUser();
    const prisma = getPrisma();
    await prisma.$transaction(async (tx) => {
      await tx.focusArea.deleteMany({ where: { userId: user.id } });
      for (const [index, area] of data.areas.entries()) {
        const created = await tx.focusArea.create({
          data: {
            userId: user.id,
            type: area.type,
            priority: index + 1,
            outcomeImage: area.outcomeImage,
            processImage: area.processImage,
            caption: area.caption,
            obstacle: area.obstacle,
            wordOfYear: area.wordOfYear,
            feelingChips: area.feelingChips ?? [],
          },
        });
        const board = await tx.moodBoard.create({
          data: { userId: user.id, focusAreaId: created.id },
        });
        const images = [area.outcomeImage, area.processImage].filter(Boolean) as string[];
        for (const [sortOrder, imageUrl] of images.entries()) {
          await tx.moodBoardItem.create({
            data: {
              boardId: board.id,
              imageUrl,
              caption: area.caption ?? "",
              tags: [area.type],
              role: sortOrder === 0 ? "OUTCOME" : "PROCESS",
              sortOrder,
            },
          });
        }
      }
    });
    revalidatePath("/plan/mood-board");
    return { count: data.areas.length };
  });
}

export async function saveGoalChain(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        focusType: z.enum(FOCUS_TYPES),
        visionCaption: z.string().min(1),
        yearlyProof: z.string().min(2),
        twelveWeekGoal: z.string().min(2),
        monthlyGoal: z.string().optional(),
        weeklyAction: z.string().min(2),
        dailyTinyHabit: z.string().min(2),
        tinyMinutes: z.number().int().min(2).max(25).default(2),
        cue: z.string().min(2),
        obstacle: z.string().min(2),
        ifThenPlan: z.string().min(2),
        approved: z.boolean().default(true),
        visionImage: z.string().optional(),
      })
      .parse(input);
    const user = await requireUser();
    const prisma = getPrisma();
    const area = await prisma.focusArea.findFirst({
      where: { userId: user.id, type: data.focusType },
    });
    if (!area) throw new Error("That focus area is not yours.");
    const chain = await prisma.goalChain.upsert({
      where: { focusAreaId: area.id },
      create: {
        userId: user.id,
        focusAreaId: area.id,
        visionCaption: data.visionCaption,
        yearlyProof: data.yearlyProof,
        twelveWeekGoal: data.twelveWeekGoal,
        monthlyGoal: data.monthlyGoal ?? "",
        weeklyAction: data.weeklyAction,
        dailyTinyHabit: data.dailyTinyHabit,
        tinyMinutes: data.tinyMinutes,
        cue: data.cue,
        obstacle: data.obstacle,
        ifThenPlan: data.ifThenPlan,
        approved: data.approved,
      },
      update: {
        visionCaption: data.visionCaption,
        yearlyProof: data.yearlyProof,
        twelveWeekGoal: data.twelveWeekGoal,
        monthlyGoal: data.monthlyGoal ?? "",
        weeklyAction: data.weeklyAction,
        dailyTinyHabit: data.dailyTinyHabit,
        tinyMinutes: data.tinyMinutes,
        cue: data.cue,
        obstacle: data.obstacle,
        ifThenPlan: data.ifThenPlan,
        approved: data.approved,
      },
    });
    if (data.approved) {
      const existing = await prisma.goal.findFirst({ where: { chainId: chain.id } });
      if (!existing) {
        const goal = await prisma.goal.create({
          data: {
            userId: user.id,
            focusAreaId: area.id,
            chainId: chain.id,
            title: data.yearlyProof,
            approachTitle: data.yearlyProof,
            whyItMatters: data.visionCaption,
            marchTarget: data.twelveWeekGoal,
            weeklyAction: data.weeklyAction,
            obstacle: data.obstacle,
            copingPlan: data.ifThenPlan,
          },
        });
        await prisma.habit.create({
          data: {
            goalId: goal.id,
            userId: user.id,
            title: data.dailyTinyHabit,
            tinyVersion: data.dailyTinyHabit,
            cue: data.cue,
            ifThenPlan: data.ifThenPlan,
            daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
            timeOfDay: "07:30",
            visionImage: data.visionImage ?? area.outcomeImage,
          },
        });
      }
    }
    revalidatePath("/today");
    revalidatePath("/plan/goals");
    return { id: chain.id };
  });
}

export async function saveYearPlan(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        wordOfYear: z.string().min(2).max(40),
        resolution: z.string().min(2).max(280),
        tone: z.enum(["GENTLE", "BESTIE", "FIRM"]).optional(),
      })
      .parse(input);
    const user = await requireUser();
    await getPrisma().user.update({
      where: { id: user.id },
      data: {
        wordOfYear: data.wordOfYear,
        resolution: data.resolution,
        tone: data.tone ?? user.tone,
      },
    });
    return data;
  });
}
