"use client";

import { NiaButton } from "@/components/nia/button";

export function Toast({
  message,
  tone = "plum",
  onRetry,
}: {
  message: string;
  tone?: "plum" | "coral";
  onRetry?: () => void;
}) {
  return (
    <div className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-[520px] items-center justify-between gap-3 rounded-pill bg-ink px-4 py-3 text-cream lg:bottom-8">
      <p className="text-sm">
        <span className={tone === "coral" ? "text-coral" : "text-butter"}>●</span> {message}
      </p>
      {onRetry ? (
        <NiaButton variant="ghost" className="text-cream" onClick={onRetry}>
          Retry
        </NiaButton>
      ) : null}
    </div>
  );
}
