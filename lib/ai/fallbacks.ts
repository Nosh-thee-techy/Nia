import { suggestFocusAreas } from "@/lib/focus";
import type { WheelSliceId } from "@/lib/wheel";

export type ReflectionMemory = {
  chapter?: string;
  feeling?: string;
  calendar?: Record<string, number> | null;
  moments?: string[];
  wins?: string[];
  quietWin?: string;
  wheel?: Partial<Record<WheelSliceId, number>>;
  wheelLabels?: Partial<Record<WheelSliceId, string>>;
  drains?: string[];
  through?: string;
  pattern?: string;
  energyGiver?: string;
  energyDrain?: string;
  habitHelped?: string;
  habitCost?: string;
  showedUp?: string;
  releasing?: string;
  leave?: string[];
  carry?: string[];
  lesson?: string;
  followUp?: string;
};

export function fallbackFollowUp(memory: ReflectionMemory) {
  if (memory.pattern && memory.pattern.length < 12) {
    return { needed: true, question: "What usually happens right before you drop that promise?" };
  }
  if ((memory.drains?.length ?? 0) > 0 && !memory.through) {
    return { needed: true, question: "When it got heavy, what actually helped even a little?" };
  }
  if (memory.chapter) {
    return { needed: true, question: `When you say ${memory.chapter}, what did that cost you?` };
  }
  return { needed: false, question: "" };
}

export function fallbackSummary(memory: ReflectionMemory) {
  return {
    title: "My 2026, honestly",
    chapter: memory.chapter || "A year I am still naming",
    wins: [...(memory.wins ?? []), memory.quietWin].filter(Boolean) as string[],
    hardPart: [memory.drains?.join(", "), memory.through].filter(Boolean).join(" — ") || "A heavy stretch I got through.",
    pattern: memory.pattern || "I kept postponing the thing that mattered.",
    people: [memory.showedUp, memory.releasing].filter(Boolean).join(" / ") || "Some people stayed. Some things I am releasing.",
    leave: memory.leave?.length ? memory.leave : ["The rush", "The pretending"],
    carry: memory.carry?.length ? memory.carry : ["The people who stayed", "The small proofs"],
    lesson: memory.lesson || "Small kept promises beat loud plans.",
    honestLine: memory.feeling
      ? `2026 felt ${memory.feeling.toLowerCase()}. I am telling the truth about it.`
      : "I am telling the truth about 2026.",
  };
}

export function fallbackFocus(memory: ReflectionMemory) {
  return {
    areas: suggestFocusAreas({
      scores: memory.wheel ?? {},
      labels: memory.wheelLabels,
      drains: memory.drains,
      pattern: memory.pattern,
    }),
  };
}

export function fallbackWords(memory: ReflectionMemory) {
  const seed = memory.carry?.[0] || memory.lesson || "Steady";
  return { words: [seed.split(" ")[0] || "Steady", "Becoming", "Enough"] };
}

export function fallbackResolution(raw: string) {
  const avoidance = /stop|quit|don't|do not|never|no more/i.test(raw);
  if (!avoidance) return { statement: raw.trim() || "I will keep one tiny promise most days.", rewritten: false };
  return {
    statement: `I will practice the opposite of "${raw.trim()}" in a way I can do on a tired Tuesday.`,
    rewritten: true,
  };
}

export function fallbackChain(input: {
  area: string;
  caption?: string;
  obstacle?: string;
  pattern?: string;
  shrink?: boolean;
}) {
  const tiny = input.shrink ? "Two quiet minutes toward this." : "A two-minute start I can keep.";
  const obstacle = input.obstacle || input.pattern || "A full day that leaves no spare energy.";
  return {
    yearlyProof: `By December I can point to a steadier ${input.area.toLowerCase()} life.`,
    twelveWeekGoal: `By March, ${input.area.toLowerCase()} has a weekly rhythm I can name.`,
    monthlyGoal: `This month I protect one repeating hour for ${input.area.toLowerCase()}.`,
    weeklyAction: `One planned ${input.area.toLowerCase()} session this week.`,
    dailyTinyHabit: tiny,
    tinyMinutes: 2,
    cue: "After I finish my morning tea",
    obstacle,
    ifThenPlan: `If ${obstacle.toLowerCase()}, then I do only the two-minute version.`,
    coachLine: input.caption
      ? `Your picture said: ${input.caption}. We will make that true in tiny steps.`
      : "We will shrink this until a Tuesday can hold it.",
  };
}

export function fallbackJournalPrompt(kind: "MORNING" | "EVENING", habit?: string, obstacle?: string) {
  if (kind === "MORNING") {
    return { prompt: habit ? `What is the tiniest way to keep "${habit}" today?` : "What would make today feel kept?" };
  }
  return {
    prompt: obstacle
      ? `Did "${obstacle}" show up? What did you do, even if it was tiny?`
      : "What did you actually do, even if it was tiny?",
  };
}

export function fallbackReview(habitTitle: string, percent: number) {
  return {
    changeType: "shrink",
    reason: `${habitTitle} landed at ${percent}% this week. A smaller version will keep the streak kind.`,
    newValue: "Two quiet minutes toward this habit.",
  };
}
