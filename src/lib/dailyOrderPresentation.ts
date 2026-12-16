/**
 * 日常訂單畫面用的計算與格式化：狀態、金額、彙整給店家的文字。
 */

import type { DailyCategory, DailyOrder, DailyLine } from "@/types/dailyOrder";
import { isDeadlineReached } from "./orderValidation";
import { safeAmount } from "./dailyOrderValidation";

/** 分類代碼對應的中文名稱。 */
export const dailyCategories: Record<DailyCategory, string> = {
  drink: "飲料",
  lunch: "便當",
  tea: "下午茶",
  other: "其他商品",
};

/** 訂單狀態對應的中文名稱。 */
export const orderStatusLabels = {
  open: "訂購中",
  closed: "已截止",
  completed: "已完成",
  cancelled: "已取消",
};
/** 品項清單標題依分類顯示，例如「飲料品項」。 */
export const getProductLegend = (category: DailyCategory) =>
  category === "other" ? "商品品項" : `${dailyCategories[category]}品項`;

/** 實際狀態：開放中但已過截止時間，視為「已截止」。 */
export function effectiveDailyStatus(order: DailyOrder, now = new Date()) {
  return order.status === "open" && isDeadlineReached(order.deadline, now)
    ? "closed"
    : order.status;
}

/** 發起人的顯示名稱：優先用建立訂單時填的名字，舊訂單改用發起人的參與暱稱。 */
export function getHostName(order: DailyOrder): string {
  const host = order.participants.find((member) => member.id === order.hostId);

  return order.hostName ?? host?.nickname ?? "發起人";
}

/** 把「分」轉成畫面顯示的金額，例如 6500 → NT$65。 */
export const formatMoney = (amount: number) =>
  `NT$${(amount / 100).toLocaleString("zh-TW", { maximumFractionDigits: 2 })}`;

/** 加總有效明細（未取消）的金額。 */
export function totalDailyLines(lines: DailyLine[]): number {
  return lines
    .filter((line) => line.status === "active")
    .reduce((total, line) => safeAmount(total + safeAmount(line.unitPrice * line.quantity)), 0);
}
/** 快照名稱含群組前綴（例如「甜度：微糖」），表格只顯示選項本身。 */
export const getOptionLabel = (name: string) => name.slice(name.indexOf("：") + 1);

/** 組合一筆明細的選項與備註文字，例如「微糖・少冰・備註：不要吸管」。 */
export function describeLine(line: Pick<DailyLine, "selectedOptions" | "note">): string {
  return [
    ...line.selectedOptions.map((option) => getOptionLabel(option.name)),
    line.note && `備註：${line.note}`,
  ]
    .filter(Boolean)
    .join("・");
}

/** 有效明細的總杯數／份數。 */
export const countActiveUnits = (lines: DailyLine[]) =>
  lines.filter((line) => line.status === "active").reduce((sum, line) => sum + line.quantity, 0);

/** 還沒付款、且有訂購金額的參與者。 */
export function getUnpaidParticipants(order: DailyOrder) {
  return order.participants
    .map((member) => ({
      ...member,
      amount: totalDailyLines(order.lines.filter((line) => line.memberId === member.id)),
    }))
    .filter((member) => member.paymentStatus === "unpaid" && member.amount > 0);
}

/** 產生「每個人點了什麼」的文字，方便複製到群組。 */
export function formatParticipantDetails(order: DailyOrder): string {
  return order.participants
    .flatMap((member) =>
      order.lines
        .filter((line) => line.memberId === member.id && line.status === "active")
        .map((line) =>
          [
            member.nickname,
            `${line.productName} × ${line.quantity}`,
            describeLine(line),
            formatMoney(line.unitPrice * line.quantity),
          ]
            .filter(Boolean)
            .join("　"),
        ),
    )
    .join("\n");
}

/**
 * 彙整給店家的品項統計：品項、選項、備註與單價都相同的明細合併成一列並加總數量。
 */
export function summarizeDailyOrder(order: DailyOrder) {
  const rows = new Map<
    string,
    { productName: string; options: string; description: string; quantity: number; amount: number }
  >();
  for (const line of order.lines) {
    if (line.status !== "active") continue;
    const options = [...line.selectedOptions].sort((a, b) =>
      `${a.groupId}/${a.valueId}`.localeCompare(`${b.groupId}/${b.valueId}`),
    );

    // 用品項＋選項＋備註＋單價組成合併用的 key
    const key = JSON.stringify([
      line.productId,
      options.map((option) => [option.groupId, option.valueId, option.extraPrice]),
      line.note,
      line.unitPrice,
    ]);
    const details = [...options.map((option) => option.name), line.note].filter(Boolean);
    const row = rows.get(key) ?? {
      productName: line.productName,
      options: describeLine({ ...line, selectedOptions: options }),
      description: [line.productName, ...details].join("／"),
      quantity: 0,
      amount: 0,
    };
    row.quantity += line.quantity;
    row.amount = safeAmount(row.amount + line.quantity * line.unitPrice);
    rows.set(key, row);
  }

  return [...rows.values()];
}

/** 產生打電話或傳訊息給店家的訂單文字。 */
export function formatStoreSummary(order: DailyOrder) {
  return [
    order.storeName,
    order.name,
    ...summarizeDailyOrder(order).map(
      (row) => `${row.description} × ${row.quantity}　${formatMoney(row.amount)}`,
    ),
    `總計 ${formatMoney(totalDailyLines(order.lines))}`,
    order.note,
  ]
    .filter(Boolean)
    .join("\n");
}
