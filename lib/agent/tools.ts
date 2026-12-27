export type GoalDraft = {
  approachGoal: string;
  tinyHabit: string;
};

export async function createGoalDraft(input: unknown): Promise<GoalDraft> {
  void input;
  // TODO: Zod-validated draft only. Persist after user approval.
  throw new Error("TODO: implement createGoalDraft");
}

export async function createHabitDraft(input: unknown): Promise<GoalDraft> {
  void input;
  // TODO: Zod-validated habit draft.
  throw new Error("TODO: implement createHabitDraft");
}

export async function suggestAdjustment(input: unknown): Promise<unknown> {
  void input;
  // TODO: weekly review adjustment draft.
  throw new Error("TODO: implement suggestAdjustment");
}
