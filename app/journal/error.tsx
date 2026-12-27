"use client";

import { EmptyState } from "@/components/nia/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      note="the page stayed closed"
      line="The journal could not open. Try again."
      action="Retry"
      onAction={reset}
    />
  );
}
