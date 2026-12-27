"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { decryptJournalText, encryptJournalText } from "@/lib/encryption";
import { rateLimit } from "@/lib/rate-limit";
import { saveMemorySummary } from "@/lib/agent/memory";
import { chatCompletion } from "@/lib/ai";
import { run } from "@/lib/action";

const entrySchema = z.object({
  type: z.enum(["MORNING", "EVENING", "FREE"]),
  text: z.string().min(1).max(8000),
  moodTags: z.array(z.string()).max(6).default([]),
  date: z.string().optional(),
  audioUrl: z.string().nullable().optional(),
  keepAudio: z.boolean().optional(),
});

async function summarize(text: string, moodTags: string[]) {
  if (!process.env.LLM_API_KEY) {
    return { summary: text.slice(0, 140), moodTags };
  }
  try {
    const raw = await chatCompletion([
      {
        role: "system",
        content:
          "Summarise this private journal in one sentence and return JSON {summary, moodTags}. Do not quote sensitive details.",
      },
      { role: "user", content: text },
    ]);
    const start = raw.indexOf("{");
    const parsed = JSON.parse(raw.slice(start)) as { summary?: string; moodTags?: string[] };
    return {
      summary: parsed.summary ?? text.slice(0, 140),
      moodTags: parsed.moodTags?.length ? parsed.moodTags : moodTags,
    };
  } catch {
    return { summary: text.slice(0, 140), moodTags };
  }
}

export async function createEntry(input: unknown) {
  return run(async () => {
    const data = entrySchema.parse(input);
    const user = await requireUser();
    const limit = rateLimit(`journal:${user.id}`, 20, 60 * 60 * 1000);
    if (!limit.ok) throw new Error("Slow down a little. Try the journal again in a bit.");
    const date = new Date(`${data.date ?? new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
    const summary = await summarize(data.text, data.moodTags);
    const entry = await getPrisma().journalEntry.create({
      data: {
        userId: user.id,
        date,
        type: data.type,
        textEncrypted: encryptJournalText(data.text),
        moodTags: summary.moodTags,
        summary: summary.summary,
        audioUrl: data.keepAudio ? data.audioUrl ?? null : null,
      },
    });
    await saveMemorySummary(
      user.id,
      { sourceType: "journal", sourceId: entry.id, summary: summary.summary },
      null,
    ).catch(() => undefined);
    revalidatePath("/journal");
    revalidatePath("/review");
    return {
      id: entry.id,
      date: entry.date,
      type: entry.type,
      moodTags: entry.moodTags,
      summary: entry.summary,
    };
  });
}

export async function listEntries() {
  return run(async () => {
    const user = await requireUser();
    const entries = await getPrisma().journalEntry.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      select: {
        id: true,
        date: true,
        type: true,
        moodTags: true,
        summary: true,
      },
    });
    return entries;
  });
}

export async function getEntry(id: string) {
  return run(async () => {
    const user = await requireUser();
    const entry = await getPrisma().journalEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!entry) throw new Error("That entry is not yours.");
    return {
      ...entry,
      text: decryptJournalText(entry.textEncrypted),
      textEncrypted: undefined,
    };
  });
}

export async function deleteEntry(id: string) {
  return run(async () => {
    const user = await requireUser();
    const entry = await getPrisma().journalEntry.findFirst({
      where: { id, userId: user.id },
    });
    if (!entry) throw new Error("That entry is not yours.");
    await getPrisma().journalEntry.delete({ where: { id: entry.id } });
    revalidatePath("/journal");
    return { id: entry.id };
  });
}
