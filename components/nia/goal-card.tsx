import { Calendar, Clock3, Shield, Target } from "lucide-react";

export function GoalCard({
  focus,
  title,
  marchTarget,
  weeklyAction,
  tinyHabit,
  ifThenPlan,
  obstacle,
  copingPlan,
}: {
  focus: string;
  title: string;
  marchTarget: string;
  weeklyAction: string;
  tinyHabit: string;
  ifThenPlan: string;
  obstacle: string;
  copingPlan: string;
}) {
  const rows = [
    { icon: Target, label: "Target March", value: marchTarget },
    { icon: Calendar, label: "Weekly action", value: weeklyAction },
  ];
  return (
    <article className="rounded-card border border-border bg-card p-5 shadow-nia">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">{focus}</p>
      <h3 className="mt-2 font-display text-[24px] leading-[30px] text-plum">{title}</h3>
      <div className="my-4 h-px bg-border" />
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.label} className="flex gap-3">
            <row.icon className="mt-1 size-5 text-plum" strokeWidth={1.8} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">{row.label}</p>
              <p className="text-base text-ink">{row.value}</p>
            </div>
          </div>
        ))}
        <div className="rounded-input bg-lilac p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">Daily tiny habit</p>
          <p className="mt-1 text-base text-ink">{tinyHabit}</p>
        </div>
        <div className="rounded-input border border-dashed border-plum/30 bg-cream p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">If-then</p>
          <p className="mt-1 text-base text-ink">{ifThenPlan}</p>
        </div>
        <div className="flex gap-3">
          <Shield className="mt-1 size-5 text-plum" strokeWidth={1.8} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">Obstacle plan</p>
            <p className="text-sm text-ink/70">
              {obstacle} {copingPlan}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-ink/60">
          <Clock3 className="size-5 text-plum" strokeWidth={1.8} />
          Keep the two-minute version ready.
        </div>
      </div>
    </article>
  );
}
