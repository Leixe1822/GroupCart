/**
 * 把貼上的菜單文字（CSV、Tab 分隔）轉成品名與價格。
 */

export interface ImportedMenuRow {
  /** 原始文字的行號，供錯誤訊息指出位置。 */
  line: number;
  name: string;
  priceText: string;
}

// 第一行若是這些欄位名稱，就當作標題列略過
const HEADER_NAMES = ["品名", "品項", "名稱", "商品", "name"];

/** 支援雙引號包住含逗號的欄位，涵蓋試算表匯出的 CSV。 */
function splitCells(line: string): string[] {
  if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim());
  const cells: string[] = [];
  let cell = "";
  let isQuoted = false;
  for (let index = 0; index < line.length; index++) {
    const character = line[index];
    if (character === '"') {
      if (isQuoted && line[index + 1] === '"') {
        cell += '"';
        index++;
      } else isQuoted = !isQuoted;
    } else if (!isQuoted && (character === "," || character === "，")) {
      cells.push(cell.trim());
      cell = "";
    } else cell += character;
  }

  return [...cells, cell.trim()];
}

/** 將「元」轉為整數分；無法辨識、負數或超過兩位小數時回傳 null。 */
export function parseMenuPrice(text: string): number | null {
  const normalized = text
    .trim()
    .replace(/^(NT\$|NTD|\$)\s*/i, "")
    .replace(/\s*元$/, "")
    .replace(/,(?=\d{3}(?:\D|$))/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const amount = Math.round(Number(normalized) * 100);

  return Number.isSafeInteger(amount) ? amount : null;
}

/** 解析貼上的菜單。無效的行仍會保留在結果中，讓使用者於預覽修正，而不是整批失敗或默默略過。 */
export function parseMenuText(text: string): ImportedMenuRow[] {
  const rows = text.split(/\r?\n/).flatMap((content, index) => {
    if (!content.trim()) return [];
    const [name = "", ...prices] = splitCells(content);

    return [{ line: index + 1, name, priceText: prices.filter(Boolean).join(" ") }];
  });
  const isHeader =
    rows.length > 0 &&
    parseMenuPrice(rows[0].priceText) === null &&
    HEADER_NAMES.includes(rows[0].name.toLowerCase());

  return isHeader ? rows.slice(1) : rows;
}

/** 檢查單一行是否有品名與有效價格；null 代表正確。 */
export function getImportRowError(row: ImportedMenuRow): string | null {
  if (!row.name.trim()) return "缺少品名";
  if (parseMenuPrice(row.priceText) === null) return "價格無效";

  return null;
}
