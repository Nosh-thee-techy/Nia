"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type CoachNiaAvatarProps = {
  size?: 40 | 56 | 96 | 160;
  className?: string;
};

export function CoachNiaAvatar({ size = 56, className }: CoachNiaAvatarProps) {
  const [missing, setMissing] = useState(false);
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-full bg-plum text-cream ring-[3px] ring-butter",
        className,
      )}
      style={{ width: size, height: size }}
      aria-label="Coach Nia"
    >
      {missing ? (
        <span className="font-display text-lg leading-none">N</span>
      ) : (
        <Image
          src="/coach-nia.png"
          alt="Coach Nia"
          width={size}
          height={size}
          className="h-full w-full object-cover"
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}
