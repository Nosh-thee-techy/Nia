import { WHEEL_SLICES, type WheelSliceId, focusTypeFromSlice, sliceLabel } from "@/lib/wheel";

export const FOCUS_TYPES = [
  "BODY",
  "MONEY",
  "FAITH",
  "CAREER",
  "STUDY",
  "RELATIONSHIPS",
  "MIND",
  "WORK",
  "SCHOOL",
  "FRIENDS",
  "FAMILY",
  "PEACE",
  "FUN",
  "SPIRITUALITY",
] as const;

export type FocusTypeId = (typeof FOCUS_TYPES)[number];

export const FOCUS_COPY: Record<string, { title: string; subtitle: string }> = {
  BODY: { title: "Body", subtitle: "Strong, not punished" },
  MONEY: { title: "Money", subtitle: "Save without suffering" },
  FAITH: { title: "Faith", subtitle: "Prayer and peace" },
  SPIRITUALITY: { title: "Spirituality", subtitle: "A quieter inner room" },
  CAREER: { title: "Work", subtitle: "Work with room" },
  WORK: { title: "Work", subtitle: "Work with room" },
  STUDY: { title: "School", subtitle: "A page at a time" },
  SCHOOL: { title: "School", subtitle: "A page at a time" },
  RELATIONSHIPS: { title: "People", subtitle: "People I tend" },
  FRIENDS: { title: "Friends", subtitle: "People who stay" },
  FAMILY: { title: "Family", subtitle: "Home I tend" },
  MIND: { title: "Peace", subtitle: "A quieter inner room" },
  PEACE: { title: "Peace", subtitle: "A quieter inner room" },
  FUN: { title: "Fun", subtitle: "Joy that is allowed" },
};

export function focusTitle(type: string) {
  return FOCUS_COPY[type]?.title ?? type.toLowerCase();
}

export function suggestFocusAreas(input: {
  scores: Partial<Record<WheelSliceId, number>>;
  labels?: Partial<Record<WheelSliceId, string>>;
  drains?: string[];
  pattern?: string;
}) {
  const ranked = WHEEL_SLICES.map((slice) => ({
    slice,
    score: input.scores[slice] ?? 5,
    type: focusTypeFromSlice(slice, input.labels),
    title: sliceLabel(slice, input.labels),
  })).sort((a, b) => a.score - b.score);

  const picks: { type: string; title: string; reason: string }[] = [];
  for (const item of ranked) {
    if (picks.length >= 3) break;
    picks.push({
      type: item.type,
      title: item.title,
      reason: `${item.title} scored ${item.score}. That is a place 2027 can tend.`,
    });
  }

  if (input.drains?.length && picks.length) {
    picks[0] = {
      ...picks[0],
      reason: `${picks[0].reason} You also named ${input.drains[0]} as a drain.`,
    };
  }
  if (input.pattern && picks[1]) {
    picks[1] = {
      ...picks[1],
      reason: `${picks[1].reason} The pattern you named can live here.`,
    };
  }
  return picks.slice(0, 3);
}
