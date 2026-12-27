"use client";

import { useState } from "react";
import { NiaButton } from "@/components/nia/button";
import { persistGuideReset, useGuideSync } from "@/lib/use-guides";

export function GuideReset({ onReset }: { onReset?: () => void }) {
  useGuideSync();
  const [done, setDone] = useState(false);

  return (
    <div>
      <NiaButton
        variant="secondary"
        onClick={async () => {
          await persistGuideReset();
          setDone(true);
          onReset?.();
        }}
      >
        Show tips again
      </NiaButton>
      {done ? <p className="mt-2 text-sm text-ink/60">Tips will wait on each first step.</p> : null}
    </div>
  );
}
