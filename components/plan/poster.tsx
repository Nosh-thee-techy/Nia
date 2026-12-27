import Image from "next/image";
import { Logo } from "@/components/brand/logo";
import { Sunrise } from "lucide-react";

export type PosterData = {
  name: string | null;
  wordOfYear: string | null;
  images: string[];
  goals: { title: string; habit: string | null }[];
  createdAt?: Date | string;
};

export function PlanPoster({ data }: { data: PosterData }) {
  const date = data.createdAt ? new Date(data.createdAt) : new Date();
  return (
    <article className="mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-card bg-card shadow-nia">
      <div className="rounded-arch bg-butter px-6 pb-6 pt-8 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="mt-4 font-display text-[28px] leading-[34px] text-plum">My 2027 Action Board</h1>
        <p className="mt-2 text-sm text-ink/70">{data.name ?? "A Nia planner"}</p>
        <p className="mt-3 font-display text-[40px] italic text-plum">{data.wordOfYear ?? "Becoming"}</p>
      </div>
      <div className="grid grid-cols-3 gap-2 px-4 py-4">
        {(data.images.length ? data.images : ["/mood/body-walk.svg", "/mood/mind-window.svg", "/mood/money-jar.svg"])
          .slice(0, 3)
          .map((src, index) => (
            <Image
              key={`${src}-${index}`}
              src={src}
              alt="Mood"
              width={140}
              height={180}
              className="aspect-[3/4] w-full rounded-arch object-cover"
            />
          ))}
      </div>
      <ol className="space-y-2 px-6">
        {data.goals.map((goal, index) => (
          <li key={goal.title} className="text-sm text-ink">
            {index + 1}. {goal.title}
            {goal.habit ? (
              <span className="mt-1 flex items-center gap-2 text-xs text-ink/60">
                <Sunrise className="size-4 text-plum" strokeWidth={1.8} />
                {goal.habit}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="px-6 py-4">
        <p className="font-hand text-[20px] -rotate-2 text-plum">planned with nia</p>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/60">
          {date.toLocaleDateString("en-GB")}
        </p>
      </div>
    </article>
  );
}
