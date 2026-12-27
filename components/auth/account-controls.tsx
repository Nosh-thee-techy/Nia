"use client";

import Link from "next/link";
import { Show, UserButton, useAuth } from "@clerk/nextjs";

export function LandingAccountControls({
  loginHref,
  startHref,
}: {
  loginHref: string;
  startHref: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return (
      <>
        <Link
          href="/today"
          className="inline-flex h-11 items-center rounded-pill bg-plum px-4 text-sm font-semibold text-cream transition duration-[180ms] hover:-translate-y-0.5 hover:bg-ink"
        >
          Open Nia
        </Link>
        <UserButton />
      </>
    );
  }

  return (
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
  );
}

export function LandingFooterAuthLinks({
  loginHref,
  startHref,
}: {
  loginHref: string;
  startHref: string;
}) {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <Link href="/today">Open Nia</Link>;
  }

  return (
    <>
      <Link href={loginHref}>Sign in</Link>
      <Link href={startHref}>Start planning</Link>
    </>
  );
}

export function AppAccountButton() {
  return (
    <Show when="signed-in">
      <UserButton />
    </Show>
  );
}
