import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";

const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string(), auth: z.string() }),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const subscription = schema.parse(await request.json());
    await getPrisma().user.update({
      where: { id: user.id },
      data: { pushSubscription: subscription },
    });
    return NextResponse.json({ ok: true, data: { saved: true } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that subscription.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
