"use client";

import { EmptyState } from "@/components/nia/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      note="the week is still here"
      line="Sunday reset could not load. Try again."
      action="Retry"
      onAction={reset}
    />
  );
}
