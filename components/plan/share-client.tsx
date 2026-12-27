"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check } from "lucide-react";
import { PlanPoster, type PosterData } from "@/components/plan/poster";
import { NiaButton } from "@/components/nia/button";
import { track } from "@/lib/analytics";

export function ShareClient({ data }: { data: PosterData & { shareId: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const url =
    typeof window === "undefined"
      ? `/plan/${data.shareId}`
      : `${window.location.origin}/plan/${data.shareId}`;

  async function download() {
    if (!ref.current) return;
    const png = await toPng(ref.current, { cacheBust: true });
    const link = document.createElement("a");
    link.download = "nia-2027.png";
    link.href = png;
    link.click();
    await track("share_clicked");
  }

  return (
    <div>
      <div ref={ref}>
        <PlanPoster data={data} />
      </div>
      <div className="mx-auto mt-6 flex max-w-[520px] flex-col gap-3 md:flex-row">
        <NiaButton variant="butter" onClick={download}>
          Download image
        </NiaButton>
        <NiaButton
          onClick={async () => {
            await track("share_clicked");
            window.open(
              `https://wa.me/?text=${encodeURIComponent(`My 2027, with intention: ${url}`)}`,
              "_blank",
            );
          }}
        >
          Share to WhatsApp
        </NiaButton>
        <NiaButton
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            await track("share_clicked");
          }}
        >
          {copied ? <Check className="size-5" strokeWidth={1.8} /> : null}
          {copied ? "Link copied" : "Copy link"}
        </NiaButton>
      </div>
    </div>
  );
}
