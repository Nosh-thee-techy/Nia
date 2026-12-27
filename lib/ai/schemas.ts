export const followUpJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    needed: { type: "boolean" },
    question: { type: "string" },
  },
  required: ["needed", "question"],
} as const;

export const summaryJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    chapter: { type: "string" },
    wins: { type: "array", items: { type: "string" } },
    hardPart: { type: "string" },
    pattern: { type: "string" },
    people: { type: "string" },
    leave: { type: "array", items: { type: "string" } },
    carry: { type: "array", items: { type: "string" } },
    lesson: { type: "string" },
    honestLine: { type: "string" },
  },
  required: ["title", "chapter", "wins", "hardPart", "pattern", "people", "leave", "carry", "lesson", "honestLine"],
} as const;

export const focusJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    areas: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          type: { type: "string" },
          title: { type: "string" },
          reason: { type: "string" },
        },
        required: ["type", "title", "reason"],
      },
    },
  },
  required: ["areas"],
} as const;

export const wordsJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    words: { type: "array", items: { type: "string" } },
  },
  required: ["words"],
} as const;

export const resolutionJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    statement: { type: "string" },
    rewritten: { type: "boolean" },
  },
  required: ["statement", "rewritten"],
} as const;

export const chainJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    yearlyProof: { type: "string" },
    twelveWeekGoal: { type: "string" },
    monthlyGoal: { type: "string" },
    weeklyAction: { type: "string" },
    dailyTinyHabit: { type: "string" },
    tinyMinutes: { type: "integer" },
    cue: { type: "string" },
    obstacle: { type: "string" },
    ifThenPlan: { type: "string" },
    coachLine: { type: "string" },
  },
  required: [
    "yearlyProof",
    "twelveWeekGoal",
    "monthlyGoal",
    "weeklyAction",
    "dailyTinyHabit",
    "tinyMinutes",
    "cue",
    "obstacle",
    "ifThenPlan",
    "coachLine",
  ],
} as const;

export const journalPromptJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    prompt: { type: "string" },
  },
  required: ["prompt"],
} as const;

export const reviewJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    reason: { type: "string" },
    newValue: { type: "string" },
    changeType: { type: "string" },
  },
  required: ["reason", "newValue", "changeType"],
} as const;
