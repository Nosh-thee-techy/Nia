export type StoredFile = {
  url: string;
  pathname: string;
};

export async function uploadUserFile(
  pathname: string,
  file: Blob,
): Promise<StoredFile> {
  void pathname;
  void file;
  // TODO: upload with @vercel/blob put.
  throw new Error("TODO: implement uploadUserFile");
}

export async function deleteUserFile(pathname: string): Promise<void> {
  void pathname;
  // TODO: delete with @vercel/blob del.
  throw new Error("TODO: implement deleteUserFile");
}
