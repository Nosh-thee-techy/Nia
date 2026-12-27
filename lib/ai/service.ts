import { createHash } from "node:crypto";
import { chatCompletion, type ChatMessage } from "@/lib/ai";
import { COACH_NIA_SYSTEM_PROMPT, toneLine } from "@/lib/agent/prompts";
import {
  fallbackChain,
  fallbackFocus,
  fallbackFollowUp,
  fallbackJournalPrompt,
  fallbackResolution,
  fallbackReview,
  fallbackSummary,
  fallbackWords,
  type ReflectionMemory,
} from "@/lib/ai/fallbacks";
import {
  chainJsonSchema,
  focusJsonSchema,
  followUpJsonSchema,
  journalPromptJsonSchema,
  resolutionJsonSchema,
  reviewJsonSchema,
  summaryJsonSchema,
  wordsJsonSchema,
} from "@/lib/ai/schemas";

export type AiJob =
  | "followUp"
  | "summary"
  | "focus"
  | "words"
  | "resolution"
  | "chain"
  | "journalPrompt"
  | "review";

type Tone = "GENTLE" | "BESTIE" | "FIRM";

const cache = new Map<string, { at: number; value: unknown }>();
const CACHE_MS = 10 * 60 * 1000;

function modelFor(job: AiJob) {
  const key = `LLM_MODEL_${job.toUpperCase()}`;
  return process.env[key] || process.env.LLM_MODEL || "gpt-4o-mini";
}

function cacheKey(job: AiJob, payload: unknown) {
  return createHash("sha256").update(`${job}:${JSON.stringify(payload)}`).digest("hex");
}

function parseJson<T>(raw: string): T {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  return JSON.parse(start >= 0 ? raw.slice(start, end + 1) : raw) as T;
}

async function logUsage(entry: {
  userId?: string;
  job: AiJob;
  model: string;
  tokens: number;
  cached: boolean;
  ms: number;
  fallback: boolean;
}) {
  if (!process.env.DATABASE_URL) return;
  try {
    const { getPrisma } = await import("@/lib/db");
    await getPrisma().aiUsageLog.create({ data: entry });
  } catch {
    // Cost logs must never block onboarding.
  }
}

async function runJob<T>(
  job: AiJob,
  payload: unknown,
  schema: unknown,
  fallback: T,
  userId: string | undefined,
  tone: Tone,
  faithEnabled: boolean,
): Promise<T> {
  const key = cacheKey(job, payload);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) {
    await logUsage({ userId, job, model: "cache", tokens: 0, cached: true, ms: 0, fallback: false });
    return hit.value as T;
  }

  if (!process.env.LLM_API_KEY) {
    await logUsage({ userId, job, model: "scripted", tokens: 0, cached: false, ms: 0, fallback: true });
    return fallback;
  }

  const started = Date.now();
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `${COACH_NIA_SYSTEM_PROMPT}\n${toneLine(tone)}\nNever diagnose. Never shame. Prefer approach goals and a tiny next step.\nNo training on user data. Return JSON only.`,
    },
    {
      role: "user",
      content: JSON.stringify({ job, payload, faithEnabled }),
    },
  ];

  try {
    const previous = process.env.LLM_MODEL;
    process.env.LLM_MODEL = modelFor(job);
    const raw = await chatCompletion(messages, schema);
    process.env.LLM_MODEL = previous;
    const parsed = parseJson<T>(raw);
    cache.set(key, { at: Date.now(), value: parsed });
    await logUsage({
      userId,
      job,
      model: modelFor(job),
      tokens: Math.ceil(raw.length / 4),
      cached: false,
      ms: Date.now() - started,
      fallback: false,
    });
    return parsed;
  } catch {
    await logUsage({
      userId,
      job,
      model: modelFor(job),
      tokens: 0,
      cached: false,
      ms: Date.now() - started,
      fallback: true,
    });
    return fallback;
  }
}

export async function runFollowUp(memory: ReflectionMemory, userId?: string, tone: Tone = "BESTIE") {
  return runJob("followUp", memory, followUpJsonSchema, fallbackFollowUp(memory), userId, tone, false);
}

export async function runSummary(memory: ReflectionMemory, userId?: string, tone: Tone = "BESTIE") {
  return runJob("summary", memory, summaryJsonSchema, fallbackSummary(memory), userId, tone, false);
}

export async function runFocus(memory: ReflectionMemory, userId?: string, tone: Tone = "BESTIE") {
  const result = await runJob("focus", memory, focusJsonSchema, fallbackFocus(memory), userId, tone, false);
  return { areas: (result.areas ?? []).slice(0, 3) };
}

export async function runWords(memory: ReflectionMemory, userId?: string, tone: Tone = "BESTIE") {
  return runJob("words", memory, wordsJsonSchema, fallbackWords(memory), userId, tone, false);
}

export async function runResolution(raw: string, userId?: string, tone: Tone = "BESTIE") {
  return runJob("resolution", { raw }, resolutionJsonSchema, fallbackResolution(raw), userId, tone, false);
}

export async function runChain(
  input: { area: string; caption?: string; obstacle?: string; pattern?: string; shrink?: boolean },
  userId?: string,
  tone: Tone = "BESTIE",
  faithEnabled = false,
) {
  return runJob("chain", input, chainJsonSchema, fallbackChain(input), userId, tone, faithEnabled);
}

export async function runJournalPrompt(
  kind: "MORNING" | "EVENING",
  habit?: string,
  obstacle?: string,
  userId?: string,
  tone: Tone = "BESTIE",
) {
  return runJob(
    "journalPrompt",
    { kind, habit, obstacle },
    journalPromptJsonSchema,
    fallbackJournalPrompt(kind, habit, obstacle),
    userId,
    tone,
    false,
  );
}

export async function runReviewAdjust(
  habitTitle: string,
  percent: number,
  userId?: string,
  tone: Tone = "BESTIE",
) {
  return runJob(
    "review",
    { habitTitle, percent },
    reviewJsonSchema,
    fallbackReview(habitTitle, percent),
    userId,
    tone,
    false,
  );
}
