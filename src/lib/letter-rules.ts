export interface LetterDraft {
  id: string;
  title: string;
  senderName: string;
  recipientName: string;
  body: string;
  unlockAt: string;
  updatedAt: string;
}

export function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function addCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

export function addCalendarYears(date: Date, years: number): Date {
  const result = new Date(date);
  const month = result.getMonth();
  const day = result.getDate();
  result.setDate(1);
  result.setFullYear(result.getFullYear() + years);
  result.setMonth(month);
  const lastDay = new Date(result.getFullYear(), month + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

/** Date-only fields use the local calendar, never UTC conversion. */
export function toLocalDateString(date: Date): string {
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function parseLocalDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && toLocalDateString(date) === value ? date : null;
}

export function isLetterReady(unlockAt: string, now = new Date()): boolean {
  const unlockDate = parseLocalDate(unlockAt);
  return unlockDate !== null && now >= unlockDate;
}

export function validateLetter(letter: LetterDraft, now = new Date()): string[] {
  const errors: string[] = [];
  if (!letter.title.trim()) errors.push("请为这封信填写标题。");
  if (letter.title.trim().length > 100 || letter.title.length > 100) errors.push("标题最多 100 个字符。");
  if (letter.senderName.length > 80 || letter.recipientName.length > 80) {
    errors.push("寄信人和收信人姓名最多 80 个字符。");
  }
  if (!letter.body.trim()) errors.push("写下一些想对未来说的话，再保存草稿。");
  if (letter.body.length > 30000) errors.push("信件正文最多 30000 个字符。");
  const date = parseLocalDate(letter.unlockAt);
  if (!date) {
    errors.push("请选择有效的开启日期。");
  } else if (date <= new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    errors.push("开启日期需要晚于今天。");
  }
  return errors;
}
