import { z } from "zod";

export const goalDraftJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    approachGoal: { type: "string" },
    marchTarget: { type: "string" },
    weeklyAction: { type: "string" },
    tinyHabit: { type: "string" },
    cue: { type: "string" },
    ifThenPlan: { type: "string" },
    obstacle: { type: "string" },
    copingPlan: { type: "string" },
    suggestedDays: { type: "array", items: { type: "integer" } },
    suggestedTime: { type: "string" },
  },
  required: [
    "approachGoal",
    "marchTarget",
    "weeklyAction",
    "tinyHabit",
    "cue",
    "ifThenPlan",
    "obstacle",
    "copingPlan",
    "suggestedDays",
    "suggestedTime",
  ],
} as const;

export const goalDraftSchema = z.object({
  approachGoal: z.string().min(2),
  marchTarget: z.string().min(2),
  weeklyAction: z.string().min(2),
  tinyHabit: z.string().min(2),
  cue: z.string().min(2),
  ifThenPlan: z.string().min(2),
  obstacle: z.string().min(2),
  copingPlan: z.string().min(2),
  suggestedDays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  suggestedTime: z.string().min(1),
});

export type GoalDraft = z.infer<typeof goalDraftSchema>;

export const habitDraftSchema = goalDraftSchema.pick({
  tinyHabit: true,
  cue: true,
  ifThenPlan: true,
  suggestedDays: true,
  suggestedTime: true,
});

export type HabitDraft = z.infer<typeof habitDraftSchema>;

export const adjustmentSchema = z.object({
  habitId: z.string().min(1),
  changeType: z.enum(["shrink", "move_time", "change_days"]),
  reason: z.string().min(2),
  newValue: z.string().min(1),
});

export type AdjustmentDraft = z.infer<typeof adjustmentSchema>;

export function createGoalDraft(input: unknown): GoalDraft {
  return goalDraftSchema.parse(input);
}

export function createHabitDraft(input: unknown): HabitDraft {
  return habitDraftSchema.parse(input);
}

export function suggestAdjustment(input: unknown): AdjustmentDraft {
  return adjustmentSchema.parse(input);
}
