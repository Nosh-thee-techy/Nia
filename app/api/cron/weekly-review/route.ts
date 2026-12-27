import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { sendNotification } from "@/lib/notifications";

function authorize(request: Request) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorize(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, skipped: "no database" });
  }

  const prisma = getPrisma();
  const now = new Date();
  const start = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const users = await prisma.user.findMany({ where: { onboardingComplete: true } });
  let created = 0;
  for (const user of users) {
    const existing = await prisma.notificationLog.findFirst({
      where: { userId: user.id, channel: "weekly-review", sentAt: { gte: start } },
    });
    if (existing) continue;
    await sendNotification({
      userId: user.id,
      title: "Sunday reset",
      body: "Your week is ready to review.",
      channel: "push",
      url: "/review",
      subscription: user.pushSubscription as never,
    }).catch(() => undefined);
    await prisma.notificationLog.create({
      data: { userId: user.id, channel: "weekly-review", sentAt: now },
    });
    created += 1;
  }
  return NextResponse.json({ ok: true, created });
}

export async function POST(request: Request) {
  return GET(request);
}
