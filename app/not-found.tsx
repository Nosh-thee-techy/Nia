import Link from "next/link";
import { Headline } from "@/components/nia/headline";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-start bg-cream px-5 py-16 text-ink md:px-12">
      <Headline>This page wandered off.</Headline>
      <p className="mt-4 max-w-[640px] text-ink/70">The year is still here. Let’s go back to Today.</p>
      <Link
        href="/today"
        className="mt-8 inline-flex h-[52px] items-center rounded-pill bg-plum px-6 font-semibold text-cream"
      >
        Back to Today
      </Link>
    </div>
  );
}
