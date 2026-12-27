type DayStatus = "done" | "tiny" | "missed" | "off";

export function streakFromSchedule(
  scheduled: { date: string; status: DayStatus }[],
) {
  const ordered = [...scheduled].sort((a, b) => a.date.localeCompare(b.date));
  let streak = 0;
  let consecutiveMisses = 0;
  for (const day of ordered) {
    if (day.status === "off") continue;
    if (day.status === "done" || day.status === "tiny") {
      consecutiveMisses = 0;
      streak += 1;
      continue;
    }
    consecutiveMisses += 1;
    if (consecutiveMisses >= 2) streak = 0;
  }
  return streak;
}
