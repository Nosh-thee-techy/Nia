"use client";

import { useState } from "react";
import { Headline } from "@/components/nia/headline";

const items = [
  ["Do I need 20 goals?", "No. Nia keeps you to three focus areas so the year stays livable."],
  ["What if I miss a day?", "One miss is human. The streak only breaks after two missed scheduled days in a row."],
  ["Is my journal private?", "Yes. Journal text is encrypted at rest and never appears on the public poster."],
  ["Can I use this on my phone?", "Yes. Add Nia to your home screen and tick habits from Today."],
];

export function LandingFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="mx-auto max-w-[1120px] px-5 py-16 md:px-12">
      <Headline as="h2">Questions, answered softly.</Headline>
      <div className="mt-8 divide-y divide-border">
        {items.map(([q, a], index) => (
          <button
            key={q}
            type="button"
            className="block w-full py-6 text-left"
            onClick={() => setOpen(index)}
          >
            <p className="font-semibold text-plum">{q}</p>
            {open === index ? <p className="mt-2 max-w-[640px] text-sm text-ink/70">{a}</p> : null}
          </button>
        ))}
      </div>
    </section>
  );
}
