"use client";

import { useState } from "react";
import { Headline } from "@/components/nia/headline";
import { Reveal } from "@/components/landing/reveal";

const steps = [
  ["01", "Reflect", "Name how 2026 actually felt, without a performance review."],
  ["02", "Visualise", "Collect a few images for the life you want to practice."],
  ["03", "Shrink it", "Coach Nia turns a wish into a two-minute habit."],
  ["04", "Do it daily", "Tick the tiny version. Miss once. Never twice."],
] as const;

export function LandingHow() {
  const [active, setActive] = useState(0);
  const current = steps[active] ?? steps[0];

  return (
    <section id="how" className="w-full bg-cream px-5 py-20 md:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-[1280px] items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <div>
          <Reveal variant="rise">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">Four small moves</p>
            <Headline as="h2" className="mt-3">
              How a year with Nia works.
            </Headline>
          </Reveal>
          <div className="mt-8 overflow-hidden rounded-card border border-border bg-card shadow-nia">
            {steps.map(([num, title, copy], index) => {
              const open = active === index;
              return (
                <Reveal key={num} variant="stagger" delay={index * 90}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setActive(index)}
                    className={`flex w-full gap-5 px-5 py-5 text-left transition duration-[180ms] md:px-6 ${
                      index < steps.length - 1 ? "border-b border-border" : ""
                    } ${open ? "bg-lilac/70" : "hover:bg-lilac/35"}`}
                  >
                    <span className="font-display text-[28px] text-plum">{num}</span>
                    <div>
                      <h3 className="font-display text-[20px] leading-[26px] text-plum">{title}</h3>
                      {open ? <p className="mt-1 max-w-[640px] text-sm text-ink/70 lg:hidden">{copy}</p> : null}
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal variant="stagger" delay={180} className="lg:sticky lg:top-28">
          <div className="rounded-[28px] bg-plum p-8 text-cream shadow-nia">
            <p className="font-display text-[56px] leading-none text-butter">{current[0]}</p>
            <h3 className="mt-4 font-display text-[28px] leading-[34px] text-butter">{current[1]}</h3>
            <p className="mt-4 text-base leading-7 text-cream/85">{current[2]}</p>
            <p className="mt-8 font-hand text-[22px] text-butter">one step, then the next</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
