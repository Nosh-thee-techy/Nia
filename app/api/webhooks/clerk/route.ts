import { NextResponse } from "next/server";

export async function POST() {
  // TODO: verify CLERK_WEBHOOK_SECRET with svix and sync users.
  return NextResponse.json({ ok: true }, { status: 200 });
}
