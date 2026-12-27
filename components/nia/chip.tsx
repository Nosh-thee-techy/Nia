"use client";

import { cn } from "@/lib/utils";

export function Chip({
  selected,
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-pill border border-plum/20 bg-cream px-4 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum",
        selected && "border-plum bg-plum text-cream",
        className,
      )}
      {...props}
    >
      {selected ? <span className="size-1.5 rounded-full bg-butter" /> : null}
      {children}
    </button>
  );
}
