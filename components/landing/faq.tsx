"use client";

import { useState } from "react";
import { Headline } from "@/components/nia/headline";
import { Reveal } from "@/components/landing/reveal";

const items = [
  ["Do I need 20 goals?", "No. Nia keeps you to three focus areas so the year stays livable."],
  ["What if I miss a day?", "One miss is human. The streak only breaks after two missed scheduled days in a row."],
  ["Is my journal private?", "Yes. Journal text is encrypted at rest and never appears on the public poster."],
  ["Can I use this on my phone?", "Yes. Add Nia to your home screen and tick habits from Today."],
];

export function LandingFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="w-full bg-cream px-5 py-20 md:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-[1280px] items-start gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Reveal variant="unfold">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">Soft answers</p>
          <Headline as="h2" className="mt-3">
            Questions, answered softly.
          </Headline>
          <p className="mt-4 max-w-[420px] text-ink/70">
            The year stays small on purpose. These are the things people usually ask before they start.
          </p>
        </Reveal>
        <Reveal variant="unfold" delay={80}>
          <div className="overflow-hidden rounded-card border border-border bg-card shadow-nia">
            {items.map(([q, a], index) => {
              const expanded = open === index;
              return (
                <button
                  key={q}
                  type="button"
                  aria-expanded={expanded}
                  className="block w-full border-b border-border px-5 py-5 text-left last:border-b-0 md:px-6"
                  onClick={() => setOpen(expanded ? -1 : index)}
                >
                  <p className="font-semibold text-plum">{q}</p>
                  <span
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <span className="overflow-hidden">
                      <span className="mt-2 block max-w-[640px] text-sm text-ink/70">{a}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
