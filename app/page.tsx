import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/brand/logo";
import { Headline, ItalicWord } from "@/components/nia/headline";
import { CoachNiaAvatar } from "@/components/coach-nia/avatar";
import { LandingCoach } from "@/components/landing/coach-demo";
import { LandingFaq } from "@/components/landing/faq";

export default function LandingPage() {
  return (
    <div className="min-h-full bg-cream text-ink">
      <header className="mx-auto flex min-h-[72px] max-w-[1120px] flex-wrap items-center justify-between gap-3 px-5 md:px-12">
        <Logo />
        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="text-sm text-plum underline underline-offset-4">
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex h-11 items-center rounded-pill bg-plum px-4 text-sm font-semibold text-cream"
          >
            Start planning
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1120px] gap-12 px-5 py-12 md:px-12 lg:grid-cols-2 lg:py-20">
        <div className="max-w-[640px]">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-coral">
            New year, with intention
          </p>
          <Headline className="mt-4">
            Don&apos;t just wish for 2027. Plan it with <ItalicWord>Nia</ItalicWord>.
          </Headline>
          <p className="mt-4 text-lg leading-7 text-ink/70">
            A paper-planner year with a bestie coach. Reflect, picture it, shrink it, then do it daily.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              className="inline-flex h-[52px] items-center rounded-pill bg-plum px-6 font-semibold text-cream shadow-nia"
            >
              Plan my 2027
            </Link>
            <a
              href="#how"
              className="inline-flex h-[52px] items-center rounded-pill border-[1.5px] border-plum px-6 font-semibold text-plum"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-sm text-ink/50">Free to start. 15 minutes. No 20 resolutions.</p>
        </div>
        <div className="relative">
          <div className="rounded-arch bg-butter px-6 pb-8 pt-10">
            <div className="grid grid-cols-3 gap-3">
              {["/mood/body-walk.svg", "/mood/mind-window.svg", "/mood/money-jar.svg"].map((src, index) => (
                <div key={src} className={index === 1 ? "mt-8" : ""}>
                  <Image
                    src={src}
                    alt="Mood collage"
                    width={180}
                    height={240}
                    className="aspect-[3/4] w-full rounded-arch object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="absolute -bottom-6 -left-2">
            <CoachNiaAvatar size={96} />
          </div>
          <p className="absolute -right-2 top-6 max-w-[160px] rotate-[-2deg] font-hand text-[20px] text-plum">
            your year, but make it intentional
          </p>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-[1120px] px-5 py-16 md:px-12">
        <Headline as="h2">How a year with Nia works.</Headline>
        <ol className="mt-8">
          {[
            ["01", "Reflect", "Name how 2026 actually felt, without a performance review."],
            ["02", "Visualise", "Collect a few images for the life you want to practice."],
            ["03", "Shrink it", "Coach Nia turns a wish into a two-minute habit."],
            ["04", "Do it daily", "Tick the tiny version. Miss once. Never twice."],
          ].map(([num, title, copy]) => (
            <li key={num} className="flex gap-6 border-b border-border py-6">
              <span className="font-display text-[32px] text-plum">{num}</span>
              <div>
                <h3 className="font-display text-[20px] leading-[26px] text-plum">{title}</h3>
                <p className="mt-1 max-w-[640px] text-sm text-ink/70">{copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <LandingCoach />

      <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 py-16 md:px-12 lg:grid-cols-2">
        <div className="mx-auto w-full max-w-[360px] rounded-card bg-card p-4 shadow-nia">
          <div className="rounded-arch bg-butter px-4 py-6 text-center">
            <p className="font-display text-[24px] text-plum">My 2027, with intention</p>
            <p className="mt-2 font-display text-[40px] italic text-plum">Becoming</p>
          </div>
          <p className="mt-4 font-hand text-[20px] -rotate-2 text-plum">planned with nia</p>
        </div>
        <div>
          <Headline as="h2">A poster you can actually share.</Headline>
          <p className="mt-4 max-w-[640px] text-ink/70">
            Your word, three images, three goals. No journal text. No private check-ins.
          </p>
          <Link
            href="/sign-up"
            className="mt-6 inline-flex h-[52px] items-center rounded-pill bg-plum px-6 font-semibold text-cream"
          >
            See my plan style
          </Link>
        </div>
      </section>

      <LandingFaq />

      <footer className="bg-plum px-5 py-12 text-cream md:px-12">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4">
          <Logo tone="cream" />
          <p className="text-sm text-cream/70">Plan with intention. Live it daily.</p>
          <div className="flex gap-4 text-sm">
            <Link href="/sign-in">Sign in</Link>
            <Link href="/sign-up">Start planning</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
