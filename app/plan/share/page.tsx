import { ShareClient } from "@/components/plan/share-client";
import { getSharePoster } from "@/app/actions/share";
import { loadOnboardedContext } from "@/lib/page-data";

export default async function SharePage() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return (
      <ShareClient
        data={{
          name: "Amina",
          wordOfYear: "Becoming",
          shareId: "demo-share",
          images: ["/mood/body-walk.svg", "/mood/mind-window.svg", "/mood/money-jar.svg"],
          goals: [{ title: "Walk after tea", habit: "Put on shoes" }],
        }}
      />
    );
  }
  const result = await getSharePoster();
  if (!result.ok) {
    return <p className="text-coral">{result.error}</p>;
  }
  return <ShareClient data={result.data} />;
}
