export const WHEEL_SLICES = [
  "MONEY",
  "BODY",
  "WORK",
  "FAITH",
  "FRIENDS",
  "FAMILY",
  "PEACE",
  "FUN",
] as const;

export type WheelSliceId = (typeof WHEEL_SLICES)[number];

export const DEFAULT_SLICE_LABELS: Record<WheelSliceId, string> = {
  MONEY: "Money",
  BODY: "Body",
  WORK: "Work",
  FAITH: "Faith",
  FRIENDS: "Friends",
  FAMILY: "Family",
  PEACE: "Peace",
  FUN: "Fun",
};

export const SLICE_RENAMES: Partial<Record<WheelSliceId, string[]>> = {
  WORK: ["Work", "School"],
  FAITH: ["Faith", "Spirituality"],
};

export function sliceLabel(slice: WheelSliceId, labels?: Partial<Record<WheelSliceId, string>>) {
  return labels?.[slice] ?? DEFAULT_SLICE_LABELS[slice];
}

export function focusTypeFromSlice(
  slice: WheelSliceId,
  labels?: Partial<Record<WheelSliceId, string>>,
) {
  const label = sliceLabel(slice, labels);
  if (slice === "WORK" && label === "School") return "SCHOOL";
  if (slice === "FAITH" && label === "Spirituality") return "SPIRITUALITY";
  return slice;
}

export function niaWheelReaction(score: number, tone: "GENTLE" | "BESTIE" | "FIRM") {
  if (score <= 3) {
    if (tone === "FIRM") return "That slice is asking for a real plan, not a wish.";
    if (tone === "GENTLE") return "Thank you for being honest. We can start tiny here.";
    return "Oof. That one is loud. We will not ignore it.";
  }
  if (score <= 6) {
    if (tone === "FIRM") return "Middle is not a destination. We can still move it.";
    return "There is room here. Not a crisis, not done.";
  }
  if (tone === "GENTLE") return "This part held you. We will protect it.";
  return "Look at you. This slice actually showed up.";
}
