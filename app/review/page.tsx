import { ReviewClient } from "@/components/review/review-client";
import { getWeeklyReview } from "@/app/actions/review";
import { loadOnboardedContext } from "@/lib/page-data";

export default async function ReviewPage() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return (
      <ReviewClient
        live={false}
        bars={[{ habitId: "habit-1", title: "Walk for 10 minutes", percent: 60 }]}
        bestDay="Monday"
        journalCount={2}
        streak={6}
        suggestion={{
          habitId: "habit-1",
          changeType: "shrink",
          reason: "Walks slipped midweek. A two-minute version will keep the promise kind.",
          newValue: "Put on shoes and step outside.",
        }}
      />
    );
  }
  const result = await getWeeklyReview();
  if (!result.ok) return <p className="text-coral">{result.error}</p>;
  return (
    <ReviewClient
      live
      bars={result.data.bars}
      bestDay={result.data.bestDay}
      journalCount={result.data.journalCount}
      streak={result.data.streak}
      suggestion={result.data.suggestion}
    />
  );
}
