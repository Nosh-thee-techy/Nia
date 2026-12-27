import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { transcribeAudio } from "@/lib/speech";
import { uploadUserFile, deleteUserFile } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const limit = rateLimit(`speech:${user.id}`, 20, 60 * 60 * 1000);
    if (!limit.ok) {
      return NextResponse.json({ ok: false, error: "Too many voice notes." }, { status: 429 });
    }
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Record a voice note first." }, { status: 400 });
    }
    let pathname: string | null = null;
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const stored = await uploadUserFile(`users/${user.id}/voice/${crypto.randomUUID()}`, file);
      pathname = stored.pathname;
    }
    const result = await transcribeAudio(file);
    if (pathname && form.get("keepAudio") !== "true") {
      await deleteUserFile(pathname).catch(() => undefined);
    }
    return NextResponse.json({ ok: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not transcribe that note.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
