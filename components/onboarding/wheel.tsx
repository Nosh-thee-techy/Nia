"use client";

import { useMemo, useState } from "react";
import { Chip } from "@/components/nia/chip";
import { NiaButton } from "@/components/nia/button";
import {
  DEFAULT_SLICE_LABELS,
  SLICE_RENAMES,
  WHEEL_SLICES,
  niaWheelReaction,
  sliceLabel,
  type WheelSliceId,
} from "@/lib/wheel";

const COLORS = ["#4B103F", "#E86A4A", "#F7D774", "#E8DFF2", "#24101F", "#4B103F", "#E86A4A", "#F7D774"];

export function LifeWheel({
  scores,
  labels,
  tone,
  onScore,
  onRename,
}: {
  scores: Partial<Record<WheelSliceId, number>>;
  labels: Partial<Record<WheelSliceId, string>>;
  tone: "GENTLE" | "BESTIE" | "FIRM";
  onScore: (slice: WheelSliceId, score: number) => void;
  onRename: (slice: WheelSliceId, label: string) => void;
}) {
  const [active, setActive] = useState<WheelSliceId | null>(null);
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 118;

  const slices = useMemo(() => {
    return WHEEL_SLICES.map((slice, index) => {
      const start = (Math.PI * 2 * index) / 8 - Math.PI / 2;
      const end = (Math.PI * 2 * (index + 1)) / 8 - Math.PI / 2;
      const score = scores[slice] ?? 0;
      const fillR = 28 + (score / 10) * (radius - 28);
      const large = 0;
      const x1 = cx + Math.cos(start) * fillR;
      const y1 = cy + Math.sin(start) * fillR;
      const x2 = cx + Math.cos(end) * fillR;
      const y2 = cy + Math.sin(end) * fillR;
      const ox1 = cx + Math.cos(start) * radius;
      const oy1 = cy + Math.sin(start) * radius;
      const ox2 = cx + Math.cos(end) * radius;
      const oy2 = cy + Math.sin(end) * radius;
      const mid = (start + end) / 2;
      return {
        slice,
        score,
        fill: `M ${cx} ${cy} L ${x1} ${y1} A ${fillR} ${fillR} ${large} 0 1 ${x2} ${y2} Z`,
        outline: `M ${cx} ${cy} L ${ox1} ${oy1} A ${radius} ${radius} ${large} 0 1 ${ox2} ${oy2} Z`,
        lx: cx + Math.cos(mid) * 78,
        ly: cy + Math.sin(mid) * 78,
        color: COLORS[index],
      };
    });
  }, [scores, cx, cy, radius]);

  const current = active ? scores[active] : undefined;

  return (
    <div>
      <div className="relative mx-auto w-[280px]">
        <svg viewBox={`0 0 ${size} ${size}`} className="h-[280px] w-[280px]" role="img" aria-label="My 2026 Wheel">
          {slices.map((item) => (
            <g key={item.slice} className="cursor-pointer" onClick={() => setActive(item.slice)}>
              <path
                d={item.outline}
                fill="#FFF8EC"
                stroke="#4B103F"
                strokeWidth="1.5"
              />
              {item.score > 0 ? (
                <path d={item.fill} fill={item.color} opacity={0.9} className="pointer-events-none" />
              ) : null}
              <text
                x={item.lx}
                y={item.ly}
                textAnchor="middle"
                className="pointer-events-none fill-ink text-[10px] font-semibold"
              >
                {sliceLabel(item.slice, labels)}
              </text>
            </g>
          ))}
          <circle cx={cx} cy={cy} r="34" fill="#FFF8EC" stroke="#4B103F" />
          <text x={cx} y={cy - 4} textAnchor="middle" className="fill-plum text-[9px] font-semibold">
            My 2026
          </text>
          <text x={cx} y={cy + 10} textAnchor="middle" className="fill-plum text-[9px] font-semibold">
            Wheel
          </text>
        </svg>
      </div>

      {active ? (
        <div className="mt-4 rounded-card border border-border bg-card p-4 shadow-nia">
          <p className="font-display text-[20px] text-plum">{sliceLabel(active, labels)}</p>
          {SLICE_RENAMES[active] ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {SLICE_RENAMES[active]!.map((label) => (
                <Chip
                  key={label}
                  selected={(labels[active] ?? DEFAULT_SLICE_LABELS[active]) === label}
                  onClick={() => onRename(active, label)}
                >
                  {label}
                </Chip>
              ))}
            </div>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {Array.from({ length: 10 }, (_, index) => index + 1).map((score) => (
              <button
                key={score}
                type="button"
                onClick={() => onScore(active, score)}
                className={`inline-flex size-11 items-center justify-center rounded-full border ${
                  current === score ? "border-plum bg-plum text-cream" : "border-plum/20 bg-cream text-ink"
                }`}
              >
                {score}
              </button>
            ))}
          </div>
          {current ? <p className="mt-3 text-sm text-ink/70">{niaWheelReaction(current, tone)}</p> : null}
          <div className="mt-3">
            <NiaButton variant="ghost" onClick={() => setActive(null)}>
              Close slice
            </NiaButton>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-center text-sm text-ink/60">Tap a slice. Score it from the centre out.</p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {WHEEL_SLICES.map((slice) => (
          <Chip key={slice} selected={active === slice} onClick={() => setActive(slice)}>
            {sliceLabel(slice, labels)}
            {scores[slice] ? ` · ${scores[slice]}` : ""}
          </Chip>
        ))}
      </div>
    </div>
  );
}
