import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { GuideCard } from "@/components/nia/guide-card";
import { LandingCoach } from "@/components/landing/coach-demo";
import { LandingFaq } from "@/components/landing/faq";
import { LandingHero } from "@/components/landing/hero";
import { LandingHow } from "@/components/landing/how-steps";
import { LandingPoster } from "@/components/landing/poster";
import { Reveal } from "@/components/landing/reveal";
import {
  LandingAccountControls,
  LandingFooterAuthLinks,
} from "@/components/auth/account-controls";
import { isClerkConfigured, signInHref, startPlanningHref } from "@/lib/demo-mode";

export default function LandingPage() {
  const startHref = startPlanningHref();
  const loginHref = signInHref();
  const clerkEnabled = isClerkConfigured();

  return (
    <div className="flex min-h-dvh w-full flex-col bg-cream text-ink">
      <header className="sticky top-0 z-20 w-full border-b border-border bg-cream">
        <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between px-5 md:px-12 lg:px-16">
          <Logo />
          <div className="flex items-center gap-3">
            {clerkEnabled ? (
              <LandingAccountControls loginHref={loginHref} startHref={startHref} />
            ) : (
              <>
                <Link href={loginHref} className="text-sm text-plum underline underline-offset-4">
                  Sign in
                </Link>
                <Link
                  href={startHref}
                  className="inline-flex h-11 items-center rounded-pill bg-plum px-4 text-sm font-semibold text-cream transition duration-[180ms] hover:-translate-y-0.5 hover:bg-ink"
                >
                  Start planning
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <LandingHero startHref={startHref} />

      <div className="w-full px-5 pb-4 md:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-[1280px]">
          <GuideCard id="landing" tone="lilac" />
        </div>
      </div>

      <LandingHow />

      <LandingCoach />

      <LandingPoster startHref={startHref} />

      <LandingFaq />

      <footer className="mt-auto w-full bg-plum px-5 py-12 text-cream md:px-12 lg:px-16">
        <Reveal variant="fade">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4">
            <Logo tone="cream" variant="lockup" />
            <p className="text-sm text-cream/70">Plan with intention. Live it daily.</p>
            <div className="flex gap-4 text-sm">
              {clerkEnabled ? (
                <LandingFooterAuthLinks loginHref={loginHref} startHref={startHref} />
              ) : (
                <>
                  <Link href={loginHref}>Sign in</Link>
                  <Link href={startHref}>Start planning</Link>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}
