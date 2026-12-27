import Link from "next/link";
import { PlanPoster } from "@/components/plan/poster";
import { getPublicPlan } from "@/lib/share";
import { startPlanningHref } from "@/lib/demo-mode";

export default async function PublicSharePage({
  params,
}: {
  params: Promise<{ shareId: string }>;
}) {
  const { shareId } = await params;
  let data: {
    name: string | null;
    wordOfYear: string | null;
    images: string[];
    goals: { title: string; habit: string | null }[];
    createdAt: Date;
  } = {
    name: "A Nia planner",
    wordOfYear: "Becoming",
    images: [],
    goals: [],
    createdAt: new Date(),
  };
  if (process.env.DATABASE_URL) {
    const plan = await getPublicPlan(shareId).catch(() => null);
    if (plan) data = plan;
  }
  return (
    <div className="min-h-dvh w-full bg-cream px-5 py-12">
      <PlanPoster data={data} />
      <div className="mx-auto mt-8 max-w-[520px]">
        <Link
          href={startPlanningHref()}
          className="inline-flex h-[52px] w-full items-center justify-center rounded-pill bg-plum font-semibold text-cream"
        >
          Plan mine with Nia
        </Link>
      </div>
    </div>
  );
}
