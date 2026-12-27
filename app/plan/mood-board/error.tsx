"use client";

import { EmptyState } from "@/components/nia/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      note="the pictures can wait"
      line="The mood board could not load. Try again."
      action="Retry"
      onAction={reset}
    />
  );
}
