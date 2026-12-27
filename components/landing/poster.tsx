import Image from "next/image";
import Link from "next/link";
import { Headline } from "@/components/nia/headline";
import { Reveal } from "@/components/landing/reveal";

const frames = [
  { src: "/mood/walk-kind.svg", caption: "A walk that feels kind" },
  { src: "/mood/window-breath.svg", caption: "A window and a breath" },
  { src: "/mood/jar-grow.svg", caption: "A jar that grows slowly" },
];

export function LandingPoster({ startHref }: { startHref: string }) {
  return (
    <section className="w-full bg-lilac px-5 py-20 md:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-12 lg:grid-cols-2">
        <Reveal variant="poster">
          <div className="mx-auto w-full max-w-[460px] rounded-[28px] bg-card p-5 shadow-nia">
            <div className="rounded-arch bg-butter px-4 py-6 text-center">
              <p className="font-display text-[24px] text-plum">My 2027, with intention</p>
              <p className="mt-2 font-display text-[40px] italic text-plum">Becoming</p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {frames.map((item) => (
                <Image
                  key={item.src}
                  src={item.src}
                  alt={item.caption}
                  width={140}
                  height={180}
                  className="aspect-[3/4] w-full rounded-[16px] object-cover"
                />
              ))}
            </div>
            <p className="mt-4 font-hand text-[20px] text-plum">planned with nia</p>
          </div>
        </Reveal>
        <Reveal variant="poster" delay={120}>
          <Headline as="h2">A poster you can actually share.</Headline>
          <p className="mt-4 max-w-[640px] text-lg leading-7 text-ink/70">
            Your word, three images, three goals. No journal text. No private check-ins.
          </p>
          <Link
            href={startHref}
            className="mt-6 inline-flex h-[52px] items-center rounded-pill bg-plum px-6 font-semibold text-cream transition duration-[180ms] hover:-translate-y-0.5 hover:bg-ink"
          >
            See my plan style
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
