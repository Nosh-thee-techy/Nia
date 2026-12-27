export const COACH_NIA_SYSTEM_PROMPT = `
TODO: warm older-sister/bestie coach prompt.
`.trim();

export type CoachPromptInput = {
  tone: "GENTLE" | "BESTIE" | "FIRM";
  faithEnabled: boolean;
};
