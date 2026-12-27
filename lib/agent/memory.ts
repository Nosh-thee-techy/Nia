export type MemorySource = {
  sourceType: string;
  sourceId: string;
  summary: string;
};

export async function saveMemorySummary(
  userId: string,
  source: MemorySource,
  embedding: number[] | null,
): Promise<void> {
  void userId;
  void source;
  void embedding;
  // TODO: store summary and optional pgvector embedding.
}

export async function retrieveMemories(
  userId: string,
  queryEmbedding: number[],
  limit = 5,
): Promise<MemorySource[]> {
  void userId;
  void queryEmbedding;
  void limit;
  // TODO: cosine similarity query against MemoryEmbedding.
  return [];
}
