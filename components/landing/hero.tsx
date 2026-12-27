"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { Reveal } from "@/components/landing/reveal";

const collage = [
  { src: "/mood/walk-kind.svg", caption: "A walk that feels kind" },
  { src: "/mood/window-breath.svg", caption: "A window and a breath" },
  { src: "/mood/jar-grow.svg", caption: "A jar that grows slowly" },
];

export function LandingHero({
  startHref,
}: {
  startHref: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <section className="relative w-full overflow-hidden px-5 py-10 md:px-12 lg:px-16 lg:py-12">
      <div className="mx-auto grid min-h-[calc(100dvh-72px)] w-full max-w-[1280px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <Reveal variant="rise" className="max-w-[640px]">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">
            New year, with intention
          </p>
          <Headline className="mt-4">
            Don&apos;t just wish for 2027. Plan it with <ItalicWord>Nia</ItalicWord>.
          </Headline>
          <p className="mt-4 text-lg leading-7 text-ink/70">
            Not a vision board. An action board. Reflect, picture it, shrink it, then do it daily.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={startHref}
              className="inline-flex h-[52px] items-center rounded-pill bg-plum px-6 font-semibold text-cream shadow-nia transition duration-[180ms] hover:-translate-y-0.5 hover:bg-ink"
            >
              Plan my 2027
            </Link>
            <a
              href="#how"
              className="inline-flex h-[52px] items-center rounded-pill border-[1.5px] border-plum px-6 font-semibold text-plum transition duration-[180ms] hover:-translate-y-0.5 hover:bg-lilac"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-sm text-ink/50">Free to start. 15 minutes. No 20 resolutions.</p>
        </Reveal>

        <Reveal variant="rise" delay={140} className="relative w-full pb-10">
          <div className="relative rounded-[36px] bg-butter px-5 pb-14 pt-8 shadow-nia md:px-7 md:pt-9">
            <p className="mb-3 text-right font-hand text-[20px] leading-6 text-plum">
              your year, but make it intentional
            </p>
            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {collage.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setActive(index)}
                  className={index === 1 ? "mt-5" : ""}
                  aria-pressed={active === index}
                >
                  <Image
                    src={item.src}
                    alt={item.caption}
                    width={180}
                    height={240}
                    className={`aspect-[4/5] w-full rounded-arch object-cover shadow-nia transition duration-[180ms] ${
                      active === index ? "ring-[3px] ring-plum" : "hover:-translate-y-0.5"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="mt-4 text-center font-hand text-[22px] text-plum">
              {collage[active]?.caption}
            </p>
          </div>
          <div className="absolute bottom-3 left-4 flex items-end gap-3 md:left-6">
            <CoachNiaAvatar size={96} float />
            <p className="mb-3 rounded-pill bg-card px-3 py-1 font-hand text-[18px] text-plum shadow-nia">
              hi, I&apos;m Nia
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
