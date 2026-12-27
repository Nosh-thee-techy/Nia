"use client";

import { Chip } from "@/components/nia/chip";

export function QuickReplies({
  items,
  onPick,
}: {
  items: string[];
  onPick: (value: string) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((item) => (
        <Chip key={item} onClick={() => onPick(item)}>
          {item}
        </Chip>
      ))}
    </div>
  );
}
