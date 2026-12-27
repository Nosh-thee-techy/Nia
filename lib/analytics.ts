export type AnalyticsEvent =
  | "onboarding_step"
  | "onboarding_phase"
  | "plan_approved"
  | "habit_done"
  | "journal_saved"
  | "share_clicked";

export async function track(event: AnalyticsEvent, extra?: { step?: number; phase?: string }) {
  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, step: extra?.step, phase: extra?.phase }),
  }).catch(() => undefined);
}
