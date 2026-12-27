import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  href?: string;
  tone?: "plum" | "cream";
  variant?: "compact" | "lockup";
  className?: string;
};

const MARK = {
  plum: "/brand/nia-mark.png",
  cream: "/brand/nia-mark-cream.png",
} as const;

const WORD = {
  plum: "/brand/nia-word.png",
  cream: "/brand/nia-word-cream.png",
} as const;

export function Logo({
  href = "/",
  tone = "plum",
  variant = "compact",
  className,
}: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center", className)}
      aria-label="nia home"
    >
      {variant === "lockup" ? (
        <Image
          src="/brand/nia-logo.png"
          alt=""
          width={96}
          height={96}
          sizes="64px"
          className="h-16 w-16 rounded-2xl"
        />
      ) : (
        <span className="inline-flex items-center gap-2">
          <Image
            src={MARK[tone]}
            alt=""
            width={636}
            height={330}
            sizes="64px"
            className="h-7 w-auto sm:h-8"
          />
          <Image
            src={WORD[tone]}
            alt=""
            width={414}
            height={220}
            sizes="48px"
            className="h-5 w-auto sm:h-6"
          />
        </span>
      )}
    </Link>
  );
}
