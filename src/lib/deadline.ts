/**
 * 截止時間的工具函式：預設時間、表單格式轉換與檢查。
 */

const DEFAULT_LEAD_MINUTES = 120;

const ROUNDING_MINUTES = 30;

const MILLISECONDS_PER_MINUTE = 60_000;

/** 轉為 datetime-local 欄位使用的裝置當地時間格式。 */
export function toLocalInputValue(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** 預設至少兩小時後截單，並進位到整點或半點。 */
export function getDefaultDeadline(now: Date): string {
  const step = ROUNDING_MINUTES * MILLISECONDS_PER_MINUTE;
  const earliest = now.getTime() + DEFAULT_LEAD_MINUTES * MILLISECONDS_PER_MINUTE;

  return toLocalInputValue(new Date(Math.ceil(earliest / step) * step));
}

/** 檢查使用者輸入的截止時間；null 代表有效。 */
export function getDeadlineError(value: string, now: Date): string | null {
  const timestamp = new Date(value).getTime();
  if (!value || !Number.isFinite(timestamp)) return "請填寫有效截止時間";

  return timestamp <= now.getTime() ? "截止時間必須晚於目前時間" : null;
}

/** 截止時間的快速選項；今天的固定時段已過就不提供。 */
export function getQuickDeadlines(now: Date): { label: string; value: string }[] {
  const minutesLater = (minutes: number) =>
    new Date(now.getTime() + minutes * MILLISECONDS_PER_MINUTE);
  const todayAt = (hour: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour);

  return [
    { label: "30 分鐘後", date: minutesLater(30) },
    { label: "1 小時後", date: minutesLater(60) },
    { label: "今天 12:00", date: todayAt(12) },
    { label: "今天 15:00", date: todayAt(15) },
  ]
    .filter(({ date }) => date > now)
    .map(({ label, date }) => ({ label, value: toLocalInputValue(date) }));
}
