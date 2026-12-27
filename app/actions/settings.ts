"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { decryptJournalText } from "@/lib/encryption";
import { deleteUserFile } from "@/lib/storage";
import { run } from "@/lib/action";

export async function updateReminderPrefs(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        reminderEnabled: z.boolean(),
        reminderHour: z.number().int().min(0).max(23),
      })
      .parse(input);
    const user = await requireUser();
    await getPrisma().user.update({ where: { id: user.id }, data });
    revalidatePath("/settings");
    return data;
  });
}

export async function saveAccountability(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        partnerName: z.string().min(2),
        partnerContact: z.string().min(3),
        frequency: z.string().min(2),
      })
      .parse(input);
    const user = await requireUser();
    const link = await getPrisma().accountabilityLink.create({
      data: { userId: user.id, ...data },
    });
    revalidatePath("/settings");
    return link;
  });
}

export async function updateProfile(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        tone: z.enum(["GENTLE", "BESTIE", "FIRM"]).optional(),
        avatarConfig: z.record(z.string(), z.string()).optional(),
        wordOfYear: z.string().min(2).max(40).optional(),
        keepAudio: z.boolean().optional(),
      })
      .parse(input);
    const user = await requireUser();
    const updated = await getPrisma().user.update({
      where: { id: user.id },
      data,
    });
    revalidatePath("/settings");
    return {
      tone: updated.tone,
      wordOfYear: updated.wordOfYear,
      avatarConfig: updated.avatarConfig,
      keepAudio: updated.keepAudio,
    };
  });
}

export async function exportMyData() {
  return run(async () => {
    const user = await requireUser();
    const prisma = getPrisma();
    const [focusAreas, goals, habits, completions, journal, boards] = await Promise.all([
      prisma.focusArea.findMany({ where: { userId: user.id } }),
      prisma.goal.findMany({ where: { userId: user.id } }),
      prisma.habit.findMany({ where: { userId: user.id } }),
      prisma.habitCompletion.findMany({ where: { userId: user.id } }),
      prisma.journalEntry.findMany({ where: { userId: user.id } }),
      prisma.moodBoard.findMany({
        where: { userId: user.id },
        include: { items: true, focusArea: true },
      }),
    ]);
    return {
      profile: {
        name: user.name,
        email: user.email,
        wordOfYear: user.wordOfYear,
        tone: user.tone,
      },
      focusAreas,
      goals,
      habits,
      completions,
      boards,
      journal: journal.map((entry) => ({
        date: entry.date,
        type: entry.type,
        moodTags: entry.moodTags,
        summary: entry.summary,
        text: decryptJournalText(entry.textEncrypted),
      })),
    };
  });
}

export async function deleteMyAccount(confirmation: string) {
  return run(async () => {
    if (confirmation !== "DELETE") throw new Error("Type DELETE to confirm.");
    const user = await requireUser();
    const items = await getPrisma().moodBoardItem.findMany({
      where: { board: { userId: user.id }, blobPathname: { not: null } },
    });
    await Promise.all(items.map((item) => deleteUserFile(item.blobPathname ?? "")));
    await getPrisma().user.delete({ where: { id: user.id } });
    return { deleted: true };
  });
}

export async function getSettings() {
  return run(async () => {
    const user = await requireUser();
    const links = await getPrisma().accountabilityLink.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    return {
      name: user.name,
      email: user.email,
      tone: user.tone,
      wordOfYear: user.wordOfYear,
      avatarConfig: user.avatarConfig,
      reminderEnabled: user.reminderEnabled,
      reminderHour: user.reminderHour,
      keepAudio: user.keepAudio,
      shareId: user.shareId,
      links,
    };
  });
}
