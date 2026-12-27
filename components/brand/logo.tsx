import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  href?: string;
  tone?: "plum" | "cream";
  className?: string;
};

export function Logo({ href = "/", tone = "plum", className }: LogoProps) {
  const mark = tone === "cream" ? "#FFF8EC" : "#4B103F";
  const word = tone === "cream" ? "text-cream" : "text-plum";

  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2", className)}
      aria-label="nia home"
    >
      <span
        className="relative inline-flex h-8 w-8 items-end justify-center overflow-hidden rounded-full bg-butter"
        aria-hidden="true"
      >
        <span
          className="mb-0 h-4 w-6 rounded-t-full"
          style={{ backgroundColor: mark }}
        />
      </span>
      <span className={cn("font-display text-2xl lowercase leading-none", word)}>
        nia
      </span>
    </Link>
  );
}
