import assert from "node:assert/strict";
import test from "node:test";
import {
  addCalendarDays,
  addCalendarMonths,
  addCalendarYears,
  isLetterReady,
  parseLocalDate,
  toLocalDateString,
  validateLetter,
} from "../src/lib/letter-rules.ts";

function letter(overrides = {}) {
  return {
    id: "local-test",
    title: "写给未来的我",
    senderName: "今天的我",
    recipientName: "未来的我",
    body: "希望你一切都好。",
    unlockAt: "2030-01-01",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

test("calendar month addition clamps to the last day of the target month", () => {
  const date = addCalendarMonths(new Date(2024, 0, 31, 12), 1);
  assert.equal(date.getFullYear(), 2024);
  assert.equal(date.getMonth(), 1);
  assert.equal(date.getDate(), 29);
  assert.equal(date.getHours(), 12);
});

test("calendar year addition clamps leap day in a non-leap year", () => {
  const date = addCalendarYears(new Date(2024, 1, 29, 12), 1);
  assert.equal(date.getFullYear(), 2025);
  assert.equal(date.getMonth(), 1);
  assert.equal(date.getDate(), 28);
});

test("calendar days advance across year boundaries", () => {
  const date = addCalendarDays(new Date(2026, 11, 31, 10), 1);
  assert.equal(date.getFullYear(), 2027);
  assert.equal(date.getMonth(), 0);
  assert.equal(date.getDate(), 1);
});

test("local date status changes at local midnight", () => {
  assert.equal(isLetterReady("2030-03-10", new Date(2030, 2, 9, 23, 59, 59)), false);
  assert.equal(isLetterReady("2030-03-10", new Date(2030, 2, 10, 0, 0, 0)), true);
});

test("invalid calendar dates are rejected rather than normalized", () => {
  assert.ok(validateLetter(letter({ unlockAt: "2030-02-30" }), new Date(2029, 0, 1)).includes("请选择有效的开启日期。"));
});

test("past and current dates cannot be saved as future opening dates", () => {
  const today = new Date(2030, 0, 1, 12);
  assert.ok(validateLetter(letter({ unlockAt: "2030-01-01" }), today).includes("开启日期需要晚于今天。"));
});

test("empty title or body is rejected", () => {
  const errors = validateLetter(letter({ title: " ", body: "  " }), new Date(2026, 0, 1));
  assert.ok(errors.includes("请为这封信填写标题。"));
  assert.ok(errors.includes("写下一些想对未来说的话，再保存草稿。"));
});

test("field length limits are checked", () => {
  const errors = validateLetter(
    letter({ title: "a".repeat(101), senderName: "b".repeat(81), body: "c".repeat(30001) }),
    new Date(2026, 0, 1),
  );
  assert.ok(errors.includes("标题最多 100 个字符。"));
  assert.ok(errors.includes("寄信人和收信人姓名最多 80 个字符。"));
  assert.ok(errors.includes("信件正文最多 30000 个字符。"));
});


test("local calendar stays on the correct day around midnight", () => {
  assert.equal(toLocalDateString(addCalendarDays(new Date(2026, 11, 18, 0, 30), 1)), "2026-12-19");
  assert.equal(toLocalDateString(addCalendarYears(new Date(2026, 11, 18, 0, 30), 1)), "2027-12-18");
  assert.equal(toLocalDateString(new Date(2026, 11, 18, 23, 30)), "2026-12-18");
});

test("date-only parse uses local calendar instead of UTC", () => {
  assert.equal(toLocalDateString(parseLocalDate("2026-12-18")), "2026-12-18");
  assert.equal(parseLocalDate("2030-02-30"), null);
  assert.equal(parseLocalDate("2026-1-1"), null);
});

test("invalid dates never qualify as ready", () => {
  assert.equal(isLetterReady("2030-02-30", new Date(2031, 0, 1)), false);
  assert.equal(isLetterReady("", new Date(2031, 0, 1)), false);
});
