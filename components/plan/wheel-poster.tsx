"use client";

import { WHEEL_SLICES, sliceLabel, type WheelSliceId } from "@/lib/wheel";

export function WheelPoster({
  scores,
  labels,
}: {
  scores: Partial<Record<WheelSliceId, number>>;
  labels?: Partial<Record<WheelSliceId, string>>;
}) {
  return (
    <article className="mx-auto w-full max-w-[520px] rounded-card bg-card p-6 shadow-nia">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">My 2026 Wheel</p>
      <h2 className="mt-2 font-display text-[28px] text-plum">How the year actually scored</h2>
      <div className="mt-6 grid grid-cols-2 gap-3">
        {WHEEL_SLICES.map((slice) => (
          <div key={slice} className="rounded-card bg-lilac p-3">
            <p className="text-sm">{sliceLabel(slice, labels)}</p>
            <p className="font-display text-[28px] text-plum">{scores[slice] ?? "–"}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 font-hand text-[20px] text-plum">honest, not impressive</p>
    </article>
  );
}
