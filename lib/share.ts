import { getPrisma } from "@/lib/db";

export async function getPublicPlan(shareId: string) {
  const user = await getPrisma().user.findUnique({
    where: { shareId },
    select: {
      name: true,
      wordOfYear: true,
      shareId: true,
      createdAt: true,
      moodBoards: {
        include: {
          items: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
        take: 3,
      },
      goals: {
        where: { isActive: true },
        take: 3,
        include: { habits: { where: { isActive: true }, take: 1 } },
      },
    },
  });
  if (!user) return null;
  return {
    name: user.name,
    wordOfYear: user.wordOfYear,
    shareId: user.shareId,
    createdAt: user.createdAt,
    images: user.moodBoards.flatMap((board) => board.items.map((item) => item.imageUrl)).slice(0, 3),
    goals: user.goals.map((goal) => ({
      title: goal.approachTitle || goal.title,
      habit: goal.habits[0]?.tinyVersion ?? null,
    })),
  };
}
