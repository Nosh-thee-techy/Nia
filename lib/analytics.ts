export type AnalyticsEvent =
  | "onboarding_step"
  | "plan_approved"
  | "habit_done"
  | "journal_saved"
  | "share_clicked";

export async function track(event: AnalyticsEvent, extra?: { step?: number }) {
  await fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, step: extra?.step }),
  }).catch(() => undefined);
}
