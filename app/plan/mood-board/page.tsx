import { PlanClient } from "@/components/plan/plan-client";
import { loadPlanData } from "@/lib/page-data";
import { stockImages } from "@/lib/stock";

export default async function PlanPage() {
  const data = await loadPlanData();
  if (!data.live) {
    return (
      <PlanClient
        live={false}
        wordOfYear="Becoming"
        boards={[
          {
            id: "demo-body",
            type: "BODY",
            outcomeImage: stockImages.BODY[3]?.src,
            processImage: stockImages.BODY[0]?.src,
            caption: "A walk that feels kind",
            items: stockImages.BODY.slice(0, 2).map((item, index) => ({
              id: `demo-${index}`,
              imageUrl: item.src,
              caption: item.caption,
            })),
          },
        ]}
        chains={[]}
      />
    );
  }
  return <PlanClient live boards={data.boards} chains={data.chains} wordOfYear={data.wordOfYear} />;
}
