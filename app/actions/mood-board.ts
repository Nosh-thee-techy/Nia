"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { deleteUserFile, uploadUserFile } from "@/lib/storage";
import { run } from "@/lib/action";

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const maxBytes = 8 * 1024 * 1024;

async function ownedBoard(userId: string, focusAreaId: string) {
  const prisma = getPrisma();
  const area = await prisma.focusArea.findFirst({
    where: { id: focusAreaId, userId },
    include: { board: { include: { items: { orderBy: { sortOrder: "asc" } } } } },
  });
  if (!area?.board) throw new Error("That board is not yours.");
  return area.board;
}

export async function getBoard(focusAreaId: string) {
  return run(async () => {
    const user = await requireUser();
    return ownedBoard(user.id, focusAreaId);
  });
}

export async function getBoards() {
  return run(async () => {
    const user = await requireUser();
    return getPrisma().focusArea.findMany({
      where: { userId: user.id },
      orderBy: { priority: "asc" },
      include: {
        board: { include: { items: { orderBy: { sortOrder: "asc" } } } },
      },
    });
  });
}

export async function addStockItem(input: unknown) {
  return run(async () => {
    const data = z
      .object({
        focusAreaId: z.string(),
        imageUrl: z.string().min(1),
        caption: z.string().max(160).default(""),
        tags: z.array(z.string()).default([]),
      })
      .parse(input);
    const user = await requireUser();
    const board = await ownedBoard(user.id, data.focusAreaId);
    const item = await getPrisma().moodBoardItem.create({
      data: {
        boardId: board.id,
        imageUrl: data.imageUrl,
        caption: data.caption,
        tags: data.tags,
        sortOrder: board.items.length,
      },
    });
    revalidatePath("/plan/mood-board");
    return item;
  });
}

export async function uploadItem(formData: FormData) {
  return run(async () => {
    const user = await requireUser();
    const focusAreaId = String(formData.get("focusAreaId") ?? "");
    const file = formData.get("file");
    if (!(file instanceof File)) throw new Error("Choose an image first.");
    if (!imageTypes.has(file.type)) throw new Error("Use a JPG, PNG, WEBP, or GIF.");
    if (file.size > maxBytes) throw new Error("Images must be 8MB or smaller.");
    const board = await ownedBoard(user.id, focusAreaId);
    const stored = await uploadUserFile(
      `users/${user.id}/mood/${randomUUID()}`,
      file,
    );
    const item = await getPrisma().moodBoardItem.create({
      data: {
        boardId: board.id,
        imageUrl: stored.url,
        blobPathname: stored.pathname,
        sortOrder: board.items.length,
      },
    });
    revalidatePath("/plan/mood-board");
    return item;
  });
}

export async function updateCaption(input: unknown) {
  return run(async () => {
    const data = z.object({ itemId: z.string(), caption: z.string().max(160) }).parse(input);
    const user = await requireUser();
    const item = await getPrisma().moodBoardItem.findFirst({
      where: { id: data.itemId, board: { userId: user.id } },
    });
    if (!item) throw new Error("That image is not yours.");
    const updated = await getPrisma().moodBoardItem.update({
      where: { id: item.id },
      data: { caption: data.caption },
    });
    revalidatePath("/plan/mood-board");
    return updated;
  });
}

export async function deleteItem(itemId: string) {
  return run(async () => {
    const user = await requireUser();
    const item = await getPrisma().moodBoardItem.findFirst({
      where: { id: itemId, board: { userId: user.id } },
    });
    if (!item) throw new Error("That image is not yours.");
    if (item.blobPathname) await deleteUserFile(item.blobPathname);
    await getPrisma().moodBoardItem.delete({ where: { id: item.id } });
    revalidatePath("/plan/mood-board");
    return { id: item.id };
  });
}

export async function reorderItems(input: unknown) {
  return run(async () => {
    const data = z.object({ focusAreaId: z.string(), itemIds: z.array(z.string()) }).parse(input);
    const user = await requireUser();
    const board = await ownedBoard(user.id, data.focusAreaId);
    const allowed = new Set(board.items.map((item) => item.id));
    const ordered = data.itemIds.filter((id) => allowed.has(id));
    await getPrisma().$transaction(async (tx) => {
      for (const [index, id] of ordered.entries()) {
        await tx.moodBoardItem.update({ where: { id }, data: { sortOrder: index } });
      }
    });
    revalidatePath("/plan/mood-board");
    return { count: data.itemIds.length };
  });
}
