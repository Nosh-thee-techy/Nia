import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { getPrisma } from "@/lib/db";

type ClerkEmail = { email_address: string };
type ClerkUser = {
  id: string;
  email_addresses?: ClerkEmail[];
  first_name?: string | null;
  last_name?: string | null;
};

export async function POST(request: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "Webhook secret missing" }, { status: 500 });
  }

  const payload = await request.text();
  const headerList = await headers();
  const svixId = headerList.get("svix-id");
  const svixTimestamp = headerList.get("svix-timestamp");
  const svixSignature = headerList.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ ok: false, error: "Missing signature" }, { status: 400 });
  }

  let event: { type: string; data: ClerkUser };
  try {
    event = new Webhook(secret).verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as unknown as { type: string; data: ClerkUser };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ ok: true, skipped: "no database" });
  }

  const prisma = getPrisma();
  const email = event.data.email_addresses?.[0]?.email_address;
  const name = [event.data.first_name, event.data.last_name].filter(Boolean).join(" ") || null;

  if (event.type === "user.created" || event.type === "user.updated") {
    if (!email) return NextResponse.json({ ok: true });
    await prisma.user.upsert({
      where: { clerkId: event.data.id },
      create: { clerkId: event.data.id, email, name },
      update: { email, name },
    });
  }

  if (event.type === "user.deleted") {
    await prisma.user.deleteMany({ where: { clerkId: event.data.id } });
  }

  return NextResponse.json({ ok: true });
}
