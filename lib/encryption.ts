import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export type EncryptedPayload = {
  ciphertext: string;
  iv: string;
  tag: string;
};

function keyBytes() {
  const raw = process.env.JOURNAL_ENCRYPTION_KEY ?? "";
  if (raw) {
    const key = Buffer.from(raw, /^[0-9a-fA-F]+$/.test(raw) && raw.length === 64 ? "hex" : "utf8");
    if (key.length === 32) return key;
  }
  // Local fallback so onboarding and journal still complete when the key is missing.
  return createHash("sha256").update("nia-local-private-fallback").digest();
}

export function encryptJournalText(plainText: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyBytes(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const payload: EncryptedPayload = {
    ciphertext: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
  };
  return JSON.stringify(payload);
}

export function decryptJournalText(serialized: string): string {
  const payload = JSON.parse(serialized) as EncryptedPayload;
  const decipher = createDecipheriv(
    "aes-256-gcm",
    keyBytes(),
    Buffer.from(payload.iv, "base64"),
  );
  decipher.setAuthTag(Buffer.from(payload.tag, "base64"));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, "base64")),
    decipher.final(),
  ]);
  return plain.toString("utf8");
}

export const encryptPrivateText = encryptJournalText;
export const decryptPrivateText = decryptJournalText;
