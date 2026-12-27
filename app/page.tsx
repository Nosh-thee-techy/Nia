import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { PlaceholderPage } from "@/components/placeholder-page";

export default function LandingPage() {
  return (
    <div className="min-h-full bg-cream px-5 py-8 text-ink md:px-12">
      <header className="mx-auto flex min-h-[72px] max-w-[1120px] flex-wrap items-center justify-between gap-3">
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
      <div className="mx-auto max-w-[1120px] py-12">
        <PlaceholderPage
          title="Nia"
          line="Scaffold is ready. Landing design comes in a later prompt."
        />
      </div>
    </div>
  );
}
