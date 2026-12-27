"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function MoodBoardItem({
  src,
  caption,
  selected,
  onSelect,
}: {
  src: string;
  caption: string;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const content = (
    <>
      <span
        className={cn(
          "relative block overflow-hidden rounded-arch",
          selected && "ring-[3px] ring-plum",
        )}
      >
        <Image
          src={src}
          alt={caption || "Mood board image"}
          width={480}
          height={640}
          sizes="(max-width: 768px) 50vw, 33vw"
          className="aspect-[3/4] w-full object-cover"
        />
        {selected ? (
          <span className="absolute right-3 top-3 inline-flex size-7 items-center justify-center rounded-full bg-butter text-plum">
            <Check className="size-4" strokeWidth={1.8} />
          </span>
        ) : null}
      </span>
      {caption ? <p className="mt-2 font-hand text-[20px] -rotate-2 text-plum">{caption}</p> : null}
    </>
  );

  if (!onSelect) {
    return <div className="mb-4 block w-full break-inside-avoid text-left">{content}</div>;
  }

  return (
    <button type="button" onClick={onSelect} className="mb-4 block w-full break-inside-avoid text-left">
      {content}
    </button>
  );
}
