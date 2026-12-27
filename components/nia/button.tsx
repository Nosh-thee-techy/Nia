"use client";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "butter" | "ghost" | "destructive";

export function NiaButton({
  children,
  variant = "primary",
  size = "default",
  loading = false,
  className,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "default" | "small";
  loading?: boolean;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-pill font-semibold transition duration-[180ms] ease-out hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum disabled:pointer-events-none motion-reduce:transform-none motion-reduce:transition-none",
        size === "default" ? "h-[52px] px-6 text-base" : "h-11 px-4 text-sm",
        variant === "primary" && "bg-plum text-cream shadow-nia hover:bg-ink disabled:bg-lilac disabled:text-plum/40 disabled:shadow-none",
        variant === "secondary" && "border-[1.5px] border-plum bg-transparent text-plum hover:bg-lilac",
        variant === "butter" && "bg-butter text-plum hover:bg-butter",
        variant === "ghost" && "h-auto rounded-none px-0 text-plum underline underline-offset-4 shadow-none hover:translate-y-0",
        variant === "destructive" && "bg-transparent text-coral shadow-none",
        className,
      )}
      disabled={disabled || loading}
      {...props}
      type="button"
    >
      {loading ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
      {children}
    </button>
  );
}
