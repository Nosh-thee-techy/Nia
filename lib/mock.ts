export const mockUser = {
  name: "Amina",
  wordOfYear: "Becoming",
  tone: "BESTIE" as const,
  shareId: "demo-share",
};

export const mockFocus = ["BODY", "MONEY", "PEACE"] as const;

export const mockHabits = [
  {
    id: "habit-1",
    title: "Walk for 10 minutes",
    tinyVersion: "Put on shoes and step outside",
    cue: "After morning tea",
    timeOfDay: "07:30",
    type: "general",
    visionImage: "/mood/walk-kind.svg",
    chain: {
      visionCaption: "A walk that feels kind",
      yearlyProof: "I can point to a body I treat kindly.",
      twelveWeekGoal: "Walking is a normal part of the week.",
      weeklyAction: "Three short walks.",
      dailyTinyHabit: "Put on shoes and step outside",
      cue: "After morning tea",
      ifThenPlan: "If I feel resistance, then I only put on shoes.",
    },
    completion: null as null | { status: "DONE" | "TINY" },
  },
];
