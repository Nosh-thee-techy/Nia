"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type RevealVariant = "rise" | "stagger" | "slide" | "poster" | "unfold" | "fade";

export function Reveal({
  children,
  variant = "rise",
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  variant?: RevealVariant;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("is-in");
      return;
    }

    node.classList.add("is-armed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.classList.add("is-in");
          observer.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("nia-reveal", `nia-reveal-${variant}`, className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
