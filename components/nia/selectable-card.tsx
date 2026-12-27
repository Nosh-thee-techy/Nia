"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function SelectableCard({
  icon,
  title,
  subtitle,
  selected,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  selected?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "relative rounded-card border bg-card p-5 text-left shadow-nia transition duration-[180ms] hover:border-plum/40",
        selected ? "border-2 border-plum" : "border-border",
      )}
    >
      <span className="mb-3 inline-flex size-11 items-center justify-center rounded-full bg-lilac text-plum">
        {icon}
      </span>
      <p className="font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink/60">{subtitle}</p>
      {selected ? (
        <span className="absolute right-3 top-3 inline-flex size-6 items-center justify-center rounded-full bg-butter text-plum">
          <Check className="size-4" strokeWidth={1.8} />
        </span>
      ) : null}
    </button>
  );
}
