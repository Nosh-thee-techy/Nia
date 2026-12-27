import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { breakDownGoal } from "@/lib/agent/breakdown";
import { rateLimit } from "@/lib/rate-limit";
import { getPrisma } from "@/lib/db";
import { isLocalDemo } from "@/lib/demo-mode";

const schema = z.object({
  focusArea: z.string(),
  userGoal: z.string().min(2),
  moodCaptions: z.array(z.string()).default([]),
  reflection: z.string().optional(),
  previousDraft: z.unknown().optional(),
  instruction: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    if (isLocalDemo()) {
      const body = schema.parse(await request.json());
      const draft = await breakDownGoal({
        ...body,
        userId: "demo",
        tone: "BESTIE",
        faithEnabled: body.focusArea === "FAITH",
      });
      return NextResponse.json({ ok: true, data: draft });
    }
    const user = await requireUser();
    const limit = rateLimit(`agent:${user.id}`, 12, 60 * 60 * 1000);
    if (!limit.ok) {
      return NextResponse.json({ ok: false, error: "Too many coach requests." }, { status: 429 });
    }
    const body = schema.parse(await request.json());
    const areas = await getPrisma().focusArea.findMany({ where: { userId: user.id } });
    const draft = await breakDownGoal({
      ...body,
      userId: user.id,
      tone: user.tone,
      faithEnabled: areas.some((area) => area.type === "FAITH"),
    });
    return NextResponse.json({ ok: true, data: draft });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Coach Nia could not draft that.";
    const status = message === "Unauthorized" ? 401 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
