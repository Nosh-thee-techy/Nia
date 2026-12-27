import { del, put } from "@vercel/blob";

export type StoredFile = {
  url: string;
  pathname: string;
};

export async function uploadUserFile(pathname: string, file: Blob): Promise<StoredFile> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set.");
  }
  const blob = await put(pathname, file, {
    access: "public",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return { url: blob.url, pathname: blob.pathname };
}

export async function deleteUserFile(pathname: string): Promise<void> {
  if (!pathname || !process.env.BLOB_READ_WRITE_TOKEN) return;
  await del(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
}
