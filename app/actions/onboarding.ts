"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { run } from "@/lib/action";

const reflectionSchema = z.object({
  feelings: z.array(z.string()).max(3),
  leaving: z.string().max(500).optional(),
});

const focusSchema = z.object({
  areas: z
    .array(
      z.enum([
        "BODY",
        "MONEY",
        "FAITH",
        "CAREER",
        "STUDY",
        "RELATIONSHIPS",
        "MIND",
        "WORK",
        "SCHOOL",
        "FRIENDS",
        "FAMILY",
        "PEACE",
        "FUN",
        "SPIRITUALITY",
      ]),
    )
    .min(1)
    .max(3),
});

const wordSchema = z.object({
  wordOfYear: z.string().min(2).max(40),
  tone: z.enum(["GENTLE", "BESTIE", "FIRM"]),
  avatarConfig: z.record(z.string(), z.string()).optional(),
});

export async function saveReflection(input: unknown) {
  return run(async () => {
    const data = reflectionSchema.parse(input);
    const user = await requireUser();
    const prisma = getPrisma();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        reflection: [data.feelings.join(", "), data.leaving].filter(Boolean).join(" — "),
        onboardingStep: Math.max(user.onboardingStep, 2),
      },
    });
    return { step: 2 };
  });
}

export async function saveFocusAreas(input: unknown) {
  return run(async () => {
    const data = focusSchema.parse(input);
    const user = await requireUser();
    const prisma = getPrisma();
    await prisma.$transaction(async (tx) => {
      await tx.focusArea.deleteMany({ where: { userId: user.id } });
      await tx.focusArea.createMany({
        data: data.areas.map((type, index) => ({
          userId: user.id,
          type,
          priority: index + 1,
        })),
      });
      for (const type of data.areas) {
        const area = await tx.focusArea.findUnique({
          where: { userId_type: { userId: user.id, type } },
        });
        if (area) {
          await tx.moodBoard.create({
            data: { userId: user.id, focusAreaId: area.id },
          });
        }
      }
      await tx.user.update({
        where: { id: user.id },
        data: { onboardingStep: Math.max(user.onboardingStep, 3) },
      });
    });
    revalidatePath("/onboarding");
    return { count: data.areas.length };
  });
}

export async function saveWordAndTone(input: unknown) {
  return run(async () => {
    const data = wordSchema.parse(input);
    const user = await requireUser();
    await getPrisma().user.update({
      where: { id: user.id },
      data: {
        wordOfYear: data.wordOfYear,
        tone: data.tone,
        avatarConfig: data.avatarConfig ?? {},
        onboardingStep: Math.max(user.onboardingStep, 5),
      },
    });
    return { wordOfYear: data.wordOfYear };
  });
}

export async function completeOnboarding() {
  return run(async () => {
    const user = await requireUser();
    await getPrisma().user.update({
      where: { id: user.id },
      data: { onboardingComplete: true, onboardingStep: 20, onboardingPhase: "complete" },
    });
    revalidatePath("/today");
    return { href: "/today" };
  });
}

export async function getOnboardingState() {
  return run(async () => {
    const user = await requireUser();
    const areas = await getPrisma().focusArea.findMany({
      where: { userId: user.id },
      orderBy: { priority: "asc" },
    });
    return {
      step: user.onboardingStep,
      complete: user.onboardingComplete,
      reflection: user.reflection,
      wordOfYear: user.wordOfYear,
      tone: user.tone,
      avatarConfig: user.avatarConfig,
      areas: areas.map((area) => area.type),
      name: user.name,
    };
  });
}
