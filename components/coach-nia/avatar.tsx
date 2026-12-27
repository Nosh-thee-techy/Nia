"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type NiaExpression =
  | "welcome"
  | "listening"
  | "thinking"
  | "sideeye"
  | "proud"
  | "calm";

type CoachNiaAvatarProps = {
  size?: 40 | 56 | 96 | 160;
  className?: string;
  float?: boolean;
  expression?: NiaExpression;
};

const SRC: Record<NiaExpression, string> = {
  welcome: "/coach-nia/welcome.png",
  listening: "/coach-nia/listening.png",
  thinking: "/coach-nia/thinking.png",
  sideeye: "/coach-nia/sideeye.png",
  proud: "/coach-nia/proud.png",
  calm: "/coach-nia/calm.png",
};

export function CoachNiaAvatar({
  size = 56,
  className,
  float = false,
  expression = "calm",
}: CoachNiaAvatarProps) {
  const [missing, setMissing] = useState(false);

  return (
    <div
      className={cn("nia-avatar relative inline-flex shrink-0", float && "nia-avatar-float", className)}
      style={{ width: size, height: size }}
      aria-label="Coach Nia"
    >
      <div className="nia-avatar-stage relative h-full w-full overflow-hidden rounded-full bg-lilac">
        {missing ? (
          <span className="flex h-full w-full items-center justify-center font-display text-lg leading-none text-plum">
            N
          </span>
        ) : (
          <Image
            src={SRC[expression]}
            alt="Coach Nia"
            width={size * 2}
            height={size * 2}
            sizes={`${size}px`}
            className="h-full w-full object-cover object-[center_18%]"
            onError={() => setMissing(true)}
            priority={size >= 96}
          />
        )}
        <span aria-hidden="true" className="nia-avatar-blink pointer-events-none absolute inset-0 rounded-full" />
      </div>
    </div>
  );
}
