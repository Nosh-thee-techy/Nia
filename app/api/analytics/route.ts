import { NextResponse } from "next/server";
import { z } from "zod";

const allowed = [
  "onboarding_step",
  "onboarding_phase",
  "plan_approved",
  "habit_done",
  "journal_saved",
  "share_clicked",
] as const;

const schema = z.object({
  event: z.enum(allowed),
  step: z.number().int().optional(),
  phase: z.string().max(40).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Unknown event" }, { status: 400 });
  }
  return NextResponse.json({ ok: true, data: { event: parsed.data.event } });
}
