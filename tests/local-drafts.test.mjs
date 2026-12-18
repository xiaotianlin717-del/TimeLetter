import assert from "node:assert/strict";
import test from "node:test";
import { parseStoredDrafts, upsertDraft, removeDraft } from "../src/lib/local-drafts.ts";

const draft = (id, overrides={}) => ({
  id, title: "测试信件", senderName: "", recipientName: "未来的我", body: "合成测试正文",
  unlockAt: "2030-12-18", updatedAt: "2026-12-18T00:00:00Z", ...overrides
});

test("empty store and incomplete drafts are supported", () => {
  assert.deepEqual(parseStoredDrafts(null), []);
  const partial = draft("one", {title:"", body:"", unlockAt:""});
  assert.deepEqual(parseStoredDrafts(JSON.stringify([partial])), [partial]);
});
test("malformed JSON and malformed records are rejected", () => {
  for (const raw of ["{", "{}", JSON.stringify([{id:"bad"}]), JSON.stringify([draft("one",{body:2})])]) {
    assert.throws(() => parseStoredDrafts(raw));
  }
});
test("duplicate ids and oversized records are rejected", () => {
  assert.throws(() => parseStoredDrafts(JSON.stringify([draft("one"),draft("one")])));
  assert.throws(() => parseStoredDrafts(JSON.stringify([draft("one",{body:"a".repeat(30001)})])));
});
test("draft update preserves unrelated records and replaces matching ID", () => {
  const first = draft("one"), second = draft("two"), updated = {...first,title:"更新",updatedAt:"2026-12-19T00:00:00Z"};
  assert.deepEqual(upsertDraft([first,second],updated),[updated,second]);
});
test("deletion removes only the selected draft", () => {
  const first = draft("one"), second = draft("two");
  assert.deepEqual(removeDraft([first,second],"one"),[second]);
});
test("text with markup is retained as text, unrelated keys discarded", () => {
  const entry = draft("one",{body:"<script>synthetic</script>",unexpected:"drop"});
  assert.deepEqual(parseStoredDrafts(JSON.stringify([entry])),[draft("one",{body:entry.body})]);
});
