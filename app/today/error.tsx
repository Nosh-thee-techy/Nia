"use client";

import { EmptyState } from "@/components/nia/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      note="today can wait a second"
      line="The habit list did not load. Try again."
      action="Retry"
      onAction={reset}
    />
  );
}
