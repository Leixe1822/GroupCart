import type { DailyCategory, DailyOrder, DailyLine } from "@/types/dailyOrder";
import { isDeadlineReached } from "./orderValidation";
import { safeAmount } from "./dailyOrderValidation";

export const dailyCategories: Record<DailyCategory, string> = { drink: "飲料", lunch: "便當", tea: "下午茶", other: "其他商品" };
export const orderStatusLabels = { open: "訂購中", closed: "已截止", completed: "已完成", cancelled: "已取消" };
/** 品項清單標題依分類顯示，例如「飲料品項」。 */
export const getProductLegend = (category: DailyCategory) => category === "other" ? "商品品項" : `${dailyCategories[category]}品項`;
export function effectiveDailyStatus(order: DailyOrder, now = new Date()) {
  return order.status === "open" && isDeadlineReached(order.deadline, now) ? "closed" : order.status;
}
export const formatMoney = (amount: number) => `NT$${(amount / 100).toLocaleString("zh-TW", { maximumFractionDigits: 2 })}`;
export function totalDailyLines(lines: DailyLine[]): number {
  return lines.filter(line => line.status === "active").reduce((total, line) => safeAmount(total + safeAmount(line.unitPrice * line.quantity)), 0);
}
/** 快照名稱含群組前綴（例如「甜度：微糖」），表格只顯示選項本身。 */
export const getOptionLabel = (name: string) => name.slice(name.indexOf("：") + 1);
export function describeLine(line: Pick<DailyLine, "selectedOptions" | "note">): string {
  return [...line.selectedOptions.map(option => getOptionLabel(option.name)), line.note && `備註：${line.note}`].filter(Boolean).join("・");
}
export const countActiveUnits = (lines: DailyLine[]) => lines
  .filter(line => line.status === "active").reduce((sum, line) => sum + line.quantity, 0);
export function getUnpaidParticipants(order: DailyOrder) {
  return order.participants
    .map(member => ({ ...member, amount: totalDailyLines(order.lines.filter(line => line.memberId === member.id)) }))
    .filter(member => member.paymentStatus === "unpaid" && member.amount > 0);
}
export function formatParticipantDetails(order: DailyOrder): string {
  return order.participants.flatMap(member => order.lines
    .filter(line => line.memberId === member.id && line.status === "active")
    .map(line => [member.nickname, `${line.productName} × ${line.quantity}`, describeLine(line), formatMoney(line.unitPrice * line.quantity)].filter(Boolean).join("　"))).join("\n");
}
export function summarizeDailyOrder(order: DailyOrder) {
  const rows = new Map<string, { productName: string; options: string; description: string; quantity: number; amount: number }>();
  for (const line of order.lines) {
    if (line.status !== "active") continue;
    const options = [...line.selectedOptions].sort((a, b) => `${a.groupId}/${a.valueId}`.localeCompare(`${b.groupId}/${b.valueId}`));
    const key = JSON.stringify([line.productId, options.map(option => [option.groupId, option.valueId, option.extraPrice]), line.note, line.unitPrice]);
    const details = [...options.map(option => option.name), line.note].filter(Boolean);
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
export function formatStoreSummary(order: DailyOrder) {
  return [order.storeName, order.name, ...summarizeDailyOrder(order).map(row => `${row.description} × ${row.quantity}　${formatMoney(row.amount)}`), `總計 ${formatMoney(totalDailyLines(order.lines))}`, order.note].filter(Boolean).join("\n");
}
