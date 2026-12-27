"use client";

import { useState } from "react";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { ChatBubble } from "@/components/coach-nia/chat-bubble";
import { Chip } from "@/components/nia/chip";
import { Headline } from "@/components/nia/headline";
import { Reveal } from "@/components/landing/reveal";

const lines = {
  Gentle: "We can start with two quiet minutes. That still counts.",
  Bestie: "Ah ah, we are not doing 20 resolutions. Pick three and shrink them.",
  Firm: "If it is not on the calendar, it is a wish. Put the tiny version down.",
} as const;

export function LandingCoach() {
  const [tone, setTone] = useState<keyof typeof lines>("Bestie");
  return (
    <section className="w-full bg-plum px-5 py-20 md:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 lg:grid-cols-2">
        <Reveal variant="slide">
          <Headline as="h2" className="text-butter">
            Meet Coach Nia.
          </Headline>
          <p className="mt-4 max-w-[540px] text-lg leading-7 text-cream">
            Warm, a little teasing, never cruel. She mirrors your language and keeps the plan small enough to live.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {(Object.keys(lines) as (keyof typeof lines)[]).map((item) => (
              <Chip
                key={item}
                selected={tone === item}
                onClick={() => setTone(item)}
                className={tone === item ? "border-butter bg-butter text-plum" : "border-cream/30 bg-cream text-ink"}
              >
                {item}
              </Chip>
            ))}
          </div>
        </Reveal>

        <Reveal variant="slide" delay={120}>
          <div className="rounded-[32px] bg-cream/10 p-6 shadow-nia ring-1 ring-cream/10 md:p-8">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-end">
              <CoachNiaAvatar size={160} float expression="welcome" />
              <ChatBubble from="nia" className="max-w-none flex-1">
                {lines[tone]}
              </ChatBubble>
            </div>
            <p className="mt-5 text-center font-hand text-[22px] text-butter sm:text-left">
              pick a tone, she stays herself
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
