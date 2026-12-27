import { NextResponse } from "next/server";

function authorize(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  return Boolean(secret) && header === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorize(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  // TODO: build weekly review notifications.
  return NextResponse.json({ ok: true, stub: "weekly-review" });
}

export async function POST(request: Request) {
  return GET(request);
}
