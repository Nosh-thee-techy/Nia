// TODO: replace remaining mock usage once every page is fully wired to Prisma.
export const mockUser = {
  name: "Amina",
  wordOfYear: "Becoming",
  tone: "BESTIE" as const,
  shareId: "demo-share",
};

export const mockFocus = ["BODY", "MONEY", "MIND"] as const;

export const mockHabits = [
  {
    id: "habit-1",
    title: "Walk for 10 minutes",
    tinyVersion: "Put on shoes and step outside",
    cue: "After morning tea",
    timeOfDay: "07:30",
    type: "general",
    completion: null as null | { status: "DONE" | "TINY" },
  },
];
