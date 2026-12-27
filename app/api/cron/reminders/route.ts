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
  const weekday = now.getDay();
  const start = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
  const habits = await prisma.habit.findMany({
    where: { isActive: true, daysOfWeek: { has: weekday }, user: { reminderEnabled: true } },
    include: { user: true },
  });

  let created = 0;
  for (const habit of habits) {
    const existing = await prisma.notificationLog.findFirst({
      where: { userId: habit.userId, habitId: habit.id, sentAt: { gte: start } },
    });
    if (existing) continue;
    await sendNotification({
      userId: habit.userId,
      title: "Nia",
      body: habit.tinyVersion,
      channel: "push",
      url: "/today",
      subscription: habit.user.pushSubscription as never,
    }).catch(() => undefined);
    await prisma.notificationLog.create({
      data: {
        userId: habit.userId,
        habitId: habit.id,
        channel: "push",
        sentAt: now,
      },
    });
    created += 1;
  }

  return NextResponse.json({ ok: true, created });
}

export async function POST(request: Request) {
  return GET(request);
}
