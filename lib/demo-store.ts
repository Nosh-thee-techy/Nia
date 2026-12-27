import type { ReflectionMemory } from "@/lib/ai/fallbacks";
import type { WheelSliceId } from "@/lib/wheel";

export type DemoBoardItem = {
  id: string;
  imageUrl: string;
  caption: string;
  role?: "OUTCOME" | "PROCESS" | "EXTRA";
};
export type DemoBoard = {
  id: string;
  type: string;
  items: DemoBoardItem[];
  outcomeImage?: string;
  processImage?: string;
  caption?: string;
  obstacle?: string;
  wordOfYear?: string;
  feelingChips?: string[];
};
export type DemoJournal = { id: string; date: string; moodTags: string[]; summary: string };
export type DemoChain = {
  focus: string;
  visionCaption: string;
  yearlyProof: string;
  twelveWeekGoal: string;
  monthlyGoal: string;
  weeklyAction: string;
  dailyTinyHabit: string;
  tinyMinutes: number;
  cue: string;
  obstacle: string;
  ifThenPlan: string;
  approved: boolean;
  visionImage?: string;
};

export type DemoState = {
  feelings: string[];
  leaving: string;
  areas: string[];
  wordOfYear: string;
  tone: "GENTLE" | "BESTIE" | "FIRM";
  boards: DemoBoard[];
  journal: DemoJournal[];
  habits: Record<string, "DONE" | "TINY" | null>;
  reflection: ReflectionMemory;
  wheel: Partial<Record<WheelSliceId, number>>;
  wheelLabels: Partial<Record<WheelSliceId, string>>;
  summary: Record<string, unknown> | null;
  resolution: string;
  chains: DemoChain[];
  onboardingDone: boolean;
};

const KEY = "nia-demo-state";

export const emptyDemo: DemoState = {
  feelings: [],
  leaving: "",
  areas: ["BODY"],
  wordOfYear: "Becoming",
  tone: "BESTIE",
  boards: [],
  journal: [],
  habits: {},
  reflection: {},
  wheel: {},
  wheelLabels: {},
  summary: null,
  resolution: "",
  chains: [],
  onboardingDone: false,
};

let snapshot: DemoState = emptyDemo;
const listeners = new Set<() => void>();

function parseDemo(raw: string | null): DemoState {
  if (!raw) return emptyDemo;
  try {
    return { ...emptyDemo, ...(JSON.parse(raw) as DemoState) };
  } catch {
    return emptyDemo;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

export function readDemo(): DemoState {
  if (typeof window === "undefined") return emptyDemo;
  snapshot = parseDemo(localStorage.getItem(KEY));
  return snapshot;
}

export function writeDemo(patch: Partial<DemoState>) {
  const next = { ...readDemo(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  snapshot = next;
  emit();
  return next;
}

export function clearDemo() {
  localStorage.removeItem(KEY);
  snapshot = emptyDemo;
  emit();
}

export function subscribeDemo(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      snapshot = parseDemo(localStorage.getItem(KEY));
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getDemoSnapshot() {
  if (typeof window === "undefined") return emptyDemo;
  const raw = localStorage.getItem(KEY);
  const next = parseDemo(raw);
  if (JSON.stringify(snapshot) !== JSON.stringify(next)) snapshot = next;
  return snapshot;
}

export function getDemoServerSnapshot() {
  return emptyDemo;
}
