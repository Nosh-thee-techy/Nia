export const GUIDE_IDS = ["landing", "reflection", "wheel", "board", "chain", "today", "plan"] as const;

export type GuideId = (typeof GUIDE_IDS)[number];

export type GuideCopy = {
  title: string;
  body: string;
  next: string;
  expression: "welcome" | "listening" | "thinking" | "sideeye" | "proud" | "calm";
};

export const GUIDE_COPY: Record<GuideId, GuideCopy> = {
  landing: {
    title: "Karibu. Start here.",
    body: "Nia helps you tell the truth about 2026, then make 2027 small enough to keep.",
    next: "Tap Plan my 2027 when you are ready. You can skip this note.",
    expression: "welcome",
  },
  reflection: {
    title: "We start with 2026.",
    body: "Eight short questions. Honest is enough. Skip a screen if you need to.",
    next: "Pick a coach tone, then Continue. You can skip this note.",
    expression: "listening",
  },
  wheel: {
    title: "Score My 2026 Wheel.",
    body: "Tap a slice and fill it from the centre. Even the quiet parts of the year count.",
    next: "Score every slice, then Continue. Skip is fine. You can skip this note too.",
    expression: "calm",
  },
  board: {
    title: "This is an action board.",
    body: "Pick one picture of the life you want, and one of the practice that gets you there.",
    next: "Write what it means for you, then Continue. You can skip this note.",
    expression: "proud",
  },
  chain: {
    title: "Shrink the picture.",
    body: "I will suggest a path from the year down to a Tuesday. You approve every line.",
    next: "Change a line if you want, then Continue. Make it smaller anytime. You can skip this note.",
    expression: "thinking",
  },
  today: {
    title: "This is Today.",
    body: "Tick the tiny keep, or take the two-minute version. Miss once if you must. Never twice.",
    next: "Start with one habit. Journal can wait until evening. You can skip this note.",
    expression: "listening",
  },
  plan: {
    title: "Your plan lives here.",
    body: "The pictures have jobs now. Look at the board, then zoom the chains from the year down to the daily keep.",
    next: "When you are ready, go back to Today. You can skip this note.",
    expression: "calm",
  },
};

export type GuideState = {
  v: 1;
  dismissed: Partial<Record<GuideId, true>>;
};

export const emptyGuides: GuideState = { v: 1, dismissed: {} };

export function isGuideId(value: string): value is GuideId {
  return (GUIDE_IDS as readonly string[]).includes(value);
}

export function parseGuideState(raw: unknown): GuideState {
  if (!raw || typeof raw !== "object") return emptyGuides;
  const record = raw as { dismissed?: unknown };
  const dismissed: Partial<Record<GuideId, true>> = {};
  if (record.dismissed && typeof record.dismissed === "object") {
    for (const [key, value] of Object.entries(record.dismissed as Record<string, unknown>)) {
      if (isGuideId(key) && value) dismissed[key] = true;
    }
  }
  return { v: 1, dismissed };
}

export function mergeGuideState(local: GuideState, remote: GuideState): GuideState {
  return {
    v: 1,
    dismissed: { ...local.dismissed, ...remote.dismissed },
  };
}

export function dismissGuideState(state: GuideState, id: GuideId | "all"): GuideState {
  if (id === "all") {
    const dismissed: Partial<Record<GuideId, true>> = {};
    for (const guideId of GUIDE_IDS) dismissed[guideId] = true;
    return { v: 1, dismissed };
  }
  return { v: 1, dismissed: { ...state.dismissed, [id]: true } };
}
