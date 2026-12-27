"use server";

import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { run } from "@/lib/action";

export async function getSharePoster() {
  return run(async () => {
    const user = await requireUser();
    const prisma = getPrisma();
    const [boards, goals] = await Promise.all([
      prisma.moodBoard.findMany({
        where: { userId: user.id },
        include: { items: { orderBy: { sortOrder: "asc" }, take: 1 } },
      }),
      prisma.goal.findMany({
        where: { userId: user.id, isActive: true },
        take: 3,
        include: { habits: { where: { isActive: true }, take: 1 } },
      }),
    ]);
    return {
      name: user.name,
      wordOfYear: user.wordOfYear,
      shareId: user.shareId,
      createdAt: user.createdAt,
      images: boards.flatMap((board) => board.items.map((item) => item.imageUrl)).slice(0, 3),
      goals: goals.map((goal) => ({
        title: goal.approachTitle || goal.title,
        habit: goal.habits[0]?.tinyVersion ?? null,
      })),
    };
  });
}
