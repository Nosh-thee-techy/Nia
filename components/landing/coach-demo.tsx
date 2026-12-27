"use client";

import { useState } from "react";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { ChatBubble } from "@/components/coach-nia/chat-bubble";
import { Chip } from "@/components/nia/chip";
import { Headline } from "@/components/nia/headline";

const lines = {
  Gentle: "We can start with two quiet minutes. That still counts.",
  Bestie: "Ah ah, we are not doing 20 resolutions. Pick three and shrink them.",
  Firm: "If it is not on the calendar, it is a wish. Put the tiny version down.",
} as const;

export function LandingCoach() {
  const [tone, setTone] = useState<keyof typeof lines>("Bestie");
  return (
    <section className="mx-auto max-w-[1120px] px-5 md:px-12">
      <div className="rounded-[32px] bg-plum p-6 md:p-12">
        <Headline as="h2" className="text-butter">
          Meet Coach Nia.
        </Headline>
        <p className="mt-4 max-w-[640px] text-cream">
          Warm, a little teasing, never cruel. She mirrors your language and keeps the plan small enough to live.
        </p>
        <div className="mt-6 flex items-start gap-3">
          <CoachNiaAvatar size={56} />
          <ChatBubble from="nia">{lines[tone]}</ChatBubble>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {(Object.keys(lines) as (keyof typeof lines)[]).map((item) => (
            <Chip key={item} selected={tone === item} onClick={() => setTone(item)}>
              {item}
            </Chip>
          ))}
        </div>
      </div>
    </section>
  );
}
