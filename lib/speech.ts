export type TranscriptionResult = {
  text: string;
};

export async function transcribeAudio(
  file: Blob,
): Promise<TranscriptionResult> {
  void file;
  // TODO: POST to MsingiAI Sauti /v1/audio/transcriptions with MSINGI_API_KEY.
  throw new Error("TODO: implement transcribeAudio");
}
