import type { LetterDraft } from "./letter-rules";

/** Partial drafts may be empty; malformed persisted data is rejected as a whole. */
export function parseStoredDrafts(raw: string | null): LetterDraft[] {
  if (raw === null) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value)) throw new Error("Invalid draft store");
  const keys = ["id", "title", "senderName", "recipientName", "body", "unlockAt", "updatedAt"] as const;
  const ids = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== "object" || !keys.every((key) => typeof item[key] === "string")
      || !item.id || ids.has(item.id)
      || item.title.length > 100 || item.senderName.length > 80 || item.recipientName.length > 80
      || item.body.length > 30000 || !Number.isFinite(Date.parse(item.updatedAt))) {
      throw new Error("Invalid draft record");
    }
    ids.add(item.id);
  }
  return value.map(({ id, title, senderName, recipientName, body, unlockAt, updatedAt }) =>
    ({ id, title, senderName, recipientName, body, unlockAt, updatedAt }));
}

export function upsertDraft(drafts: LetterDraft[], draft: LetterDraft): LetterDraft[] {
  return [draft, ...drafts.filter((item) => item.id !== draft.id)]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function removeDraft(drafts: LetterDraft[], id: string): LetterDraft[] {
  return drafts.filter((item) => item.id !== id);
}
