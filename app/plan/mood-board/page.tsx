import { MoodBoardClient } from "@/components/plan/mood-board-client";
import { getBoards } from "@/app/actions/mood-board";
import { loadOnboardedContext } from "@/lib/page-data";
import { stockImages } from "@/lib/stock";

export default async function MoodBoardPage() {
  const context = await loadOnboardedContext();
  if (!context.live) {
    return (
      <MoodBoardClient
        live={false}
        boards={[
          {
            id: "demo-body",
            type: "BODY",
            items: stockImages.BODY.slice(0, 2).map((item, index) => ({
              id: `demo-${index}`,
              imageUrl: item.src,
              caption: item.caption,
            })),
          },
        ]}
      />
    );
  }
  const result = await getBoards();
  const boards = result.ok
    ? result.data.map((area) => ({
        id: area.id,
        type: area.type,
        items: (area.board?.items ?? []).map((item) => ({
          id: item.id,
          imageUrl: item.imageUrl,
          caption: item.caption,
        })),
      }))
    : [];
  return <MoodBoardClient live boards={boards} />;
}
