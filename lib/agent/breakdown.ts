import { z } from "zod";
import { chatCompletion } from "@/lib/ai";
import { retrieveMemories } from "@/lib/agent/memory";
import { COACH_NIA_SYSTEM_PROMPT, toneLine } from "@/lib/agent/prompts";
import { goalDraftJsonSchema, goalDraftSchema, type GoalDraft } from "@/lib/agent/tools";

const inputSchema = z.object({
  focusArea: z.string(),
  userGoal: z.string().min(2),
  moodCaptions: z.array(z.string()).default([]),
  reflection: z.string().optional(),
  tone: z.enum(["GENTLE", "BESTIE", "FIRM"]).default("BESTIE"),
  faithEnabled: z.boolean().default(false),
  previousDraft: goalDraftSchema.optional(),
  instruction: z.string().optional(),
  userId: z.string(),
});

export type BreakdownInput = z.infer<typeof inputSchema>;

function fallbackDraft(input: BreakdownInput): GoalDraft {
  const tiny = input.instruction?.toLowerCase().includes("shrink")
    ? "Two quiet minutes toward this goal."
    : "A two-minute start you can do even on a tired day.";
  return {
    approachGoal: `Move toward ${input.userGoal}`,
    marchTarget: `By March, this feels like a normal part of the week.`,
    weeklyAction: "One planned session each week.",
    tinyHabit: tiny,
    cue: "After I finish my morning tea",
    ifThenPlan: `If I feel resistance, then I will do only the two-minute version.`,
    obstacle: "A full day that leaves no spare energy.",
    copingPlan: "Shrink it to two minutes and still mark it done.",
    suggestedDays: [1, 3, 5],
    suggestedTime: "07:30",
  };
}

function parseDraft(raw: string) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  const slice = start >= 0 ? raw.slice(start, end + 1) : raw;
  return goalDraftSchema.parse(JSON.parse(slice));
}

export async function breakDownGoal(raw: unknown): Promise<GoalDraft> {
  const input = inputSchema.parse(raw);
  if (!process.env.LLM_API_KEY) return fallbackDraft(input);

  const memories = await retrieveMemories(input.userId, null, 5).catch(() => []);
  const memoryText = memories
    .map((item) => ("summaryText" in item ? item.summaryText : ""))
    .filter(Boolean)
    .join("\n");

  const user = [
    `Focus: ${input.focusArea}`,
    `Goal: ${input.userGoal}`,
    `Mood captions: ${input.moodCaptions.join("; ") || "none"}`,
    `Reflection: ${input.reflection || "none"}`,
    `Memories: ${memoryText || "none"}`,
    input.previousDraft ? `Previous draft: ${JSON.stringify(input.previousDraft)}` : "",
    input.instruction ? `Instruction: ${input.instruction}` : "",
    input.faithEnabled ? "Faith content is allowed." : "Do not include faith content.",
  ]
    .filter(Boolean)
    .join("\n");

  const messages = [
    { role: "system" as const, content: `${COACH_NIA_SYSTEM_PROMPT}\n${toneLine(input.tone)}` },
    { role: "user" as const, content: user },
  ];

  try {
    return parseDraft(await chatCompletion(messages, goalDraftJsonSchema));
  } catch {
    try {
      const repaired = await chatCompletion(
        [
          ...messages,
          {
            role: "user",
            content:
              "Your last reply was not valid JSON. Return only one JSON object matching the draft fields.",
          },
        ],
        goalDraftJsonSchema,
      );
      return parseDraft(repaired);
    } catch {
      return fallbackDraft(input);
    }
  }
}
