const MAX_BYTES = 25 * 1024 * 1024;

export type TranscriptionResult = { text: string };

export async function transcribeAudio(file: Blob): Promise<TranscriptionResult> {
  if (!process.env.MSINGI_API_KEY) {
    throw new Error("Msingi is not configured yet.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Voice notes must be 25MB or smaller.");
  }

  const body = new FormData();
  body.append("file", file, "note.webm");
  body.append("model", "asr-general");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  try {
    const response = await fetch("https://api.msingiai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.MSINGI_API_KEY}` },
      body,
      signal: controller.signal,
    });
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error("Msingi rejected the API key.");
      }
      if (response.status === 413) {
        throw new Error("That recording is too large for Msingi.");
      }
      throw new Error("Msingi could not transcribe that recording.");
    }
    const json = (await response.json()) as { text?: string };
    if (!json.text?.trim()) {
      throw new Error("Msingi heard silence. Try again a little closer to the mic.");
    }
    return { text: json.text.trim() };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Msingi took too long. Try a shorter note.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
