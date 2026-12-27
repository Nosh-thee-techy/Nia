export type EncryptedPayload = {
  ciphertext: string;
  iv: string;
  tag: string;
};

export function encryptJournalText(plainText: string): EncryptedPayload {
  void plainText;
  // TODO: AES-256-GCM with JOURNAL_ENCRYPTION_KEY.
  throw new Error("TODO: implement encryptJournalText");
}

export function decryptJournalText(payload: EncryptedPayload): string {
  void payload;
  // TODO: decrypt only for the owning user.
  throw new Error("TODO: implement decryptJournalText");
}
