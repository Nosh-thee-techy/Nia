import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { isLocalDemo } from "@/lib/demo-mode";
import { rateLimit } from "@/lib/rate-limit";
import {
  runChain,
  runFocus,
  runFollowUp,
  runJournalPrompt,
  runResolution,
  runReviewAdjust,
  runSummary,
  runWords,
} from "@/lib/ai/service";
import type { ReflectionMemory } from "@/lib/ai/fallbacks";

const schema = z.object({
  job: z.enum(["followUp", "summary", "focus", "words", "resolution", "chain", "journalPrompt", "review"]),
  memory: z.record(z.string(), z.unknown()).optional(),
  raw: z.string().optional(),
  area: z.string().optional(),
  caption: z.string().optional(),
  obstacle: z.string().optional(),
  pattern: z.string().optional(),
  shrink: z.boolean().optional(),
  kind: z.enum(["MORNING", "EVENING"]).optional(),
  habit: z.string().optional(),
  habitTitle: z.string().optional(),
  percent: z.number().optional(),
  tone: z.enum(["GENTLE", "BESTIE", "FIRM"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    let userId: string | undefined;
    let tone = body.tone ?? "BESTIE";
    if (!isLocalDemo()) {
      try {
        const user = await requireUser();
        userId = user.id;
        tone = body.tone ?? user.tone;
        const limit = rateLimit(`coach:${user.id}`, 30, 60 * 60 * 1000);
        if (!limit.ok) {
          return NextResponse.json({ ok: false, error: "Too many coach requests." }, { status: 429 });
        }
      } catch {
        // Signed-out preview still gets scripted Coach Nia so onboarding can finish.
      }
    }

    const memory = (body.memory ?? {}) as ReflectionMemory;
    let data: unknown;
    if (body.job === "followUp") data = await runFollowUp(memory, userId, tone);
    else if (body.job === "summary") data = await runSummary(memory, userId, tone);
    else if (body.job === "focus") data = await runFocus(memory, userId, tone);
    else if (body.job === "words") data = await runWords(memory, userId, tone);
    else if (body.job === "resolution") data = await runResolution(body.raw ?? "", userId, tone);
    else if (body.job === "chain") {
      data = await runChain(
        {
          area: body.area ?? "Body",
          caption: body.caption,
          obstacle: body.obstacle,
          pattern: body.pattern,
          shrink: body.shrink,
        },
        userId,
        tone,
        body.area === "FAITH" || body.area === "SPIRITUALITY",
      );
    } else if (body.job === "journalPrompt") {
      data = await runJournalPrompt(body.kind ?? "MORNING", body.habit, body.obstacle, userId, tone);
    } else {
      data = await runReviewAdjust(body.habitTitle ?? "this habit", body.percent ?? 50, userId, tone);
    }
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Coach Nia could not answer.";
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
