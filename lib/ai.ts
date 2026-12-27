export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

function baseUrl() {
  return (process.env.LLM_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
}

function timeoutMs() {
  const raw = Number(process.env.LLM_TIMEOUT_MS ?? 12000);
  return Number.isFinite(raw) ? raw : 12000;
}

async function once(messages: ChatMessage[], jsonSchema?: unknown) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs());
  try {
    const response = await fetch(`${baseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.LLM_API_KEY}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "gpt-4o-mini",
        messages,
        temperature: 0.4,
        ...(jsonSchema
          ? {
              response_format: {
                type: "json_schema",
                json_schema: {
                  name: "nia_response",
                  schema: jsonSchema,
                  strict: false,
                },
              },
            }
          : {}),
      }),
    });
    if (!response.ok) {
      throw new Error(`LLM request failed (${response.status}).`);
    }
    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error("The coach returned an empty reply.");
    return content;
  } finally {
    clearTimeout(timer);
  }
}

export async function chatCompletion(messages: ChatMessage[], jsonSchema?: unknown) {
  if (!process.env.LLM_API_KEY) {
    throw new Error("LLM_API_KEY is not set.");
  }
  try {
    return await once(messages, jsonSchema);
  } catch {
    return await once(messages, jsonSchema);
  }
}
