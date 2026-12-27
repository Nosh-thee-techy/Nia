import { getPrisma } from "@/lib/db";

export type MemorySource = {
  sourceType: string;
  sourceId: string;
  summary: string;
};

export async function saveMemorySummary(
  userId: string,
  source: MemorySource,
  embedding: number[] | null,
) {
  const prisma = getPrisma();
  const row = await prisma.memoryEmbedding.create({
    data: {
      userId,
      sourceType: source.sourceType,
      sourceId: source.sourceId,
      summaryText: source.summary,
    },
  });
  if (!embedding) return;
  try {
    await prisma.$executeRawUnsafe(
      `UPDATE "MemoryEmbedding" SET embedding = $1::vector, "updatedAt" = NOW() WHERE id = $2`,
      JSON.stringify(embedding),
      row.id,
    );
  } catch {
    // Embeddings are optional. The summary row is enough for later recall.
  }
}

export async function retrieveMemories(
  userId: string,
  queryEmbedding: number[] | null,
  limit = 5,
) {
  const prisma = getPrisma();
  if (!queryEmbedding) {
    return prisma.memoryEmbedding.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
  try {
    return await prisma.$queryRawUnsafe<
      { id: string; summaryText: string; sourceType: string; sourceId: string }[]
    >(
      `SELECT id, "summaryText", "sourceType", "sourceId"
       FROM "MemoryEmbedding"
       WHERE "userId" = $1 AND embedding IS NOT NULL
       ORDER BY embedding <=> $2::vector
       LIMIT $3`,
      userId,
      JSON.stringify(queryEmbedding),
      limit,
    );
  } catch {
    return prisma.memoryEmbedding.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}
