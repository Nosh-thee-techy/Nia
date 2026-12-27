"use client";

import { EmptyState } from "@/components/nia/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-[640px] px-5 py-16">
      <EmptyState
        note="that page stumbled"
        line="Coach Nia is still here. Try the page again."
        action="Retry"
        onAction={reset}
      />
    </div>
  );
}
