import { TodayClient } from "@/components/today/today-client";
import { loadTodayData } from "@/lib/page-data";
import { getStreak } from "@/app/actions/habits";

export default async function TodayPage() {
  const data = await loadTodayData();
  let streak = data.streak;
  if (data.live) {
    const result = await getStreak();
    if (result.ok) streak = result.data.streak;
  }
  return <TodayClient {...data} streak={streak} />;
}
