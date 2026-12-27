export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function chatCompletion(
  messages: ChatMessage[],
  jsonSchema?: unknown,
): Promise<string> {
  void messages;
  void jsonSchema;
  // TODO: call LLM_API_KEY / LLM_MODEL with timeout and one retry.
  throw new Error("TODO: implement chatCompletion");
}
