import { z } from "zod";
import { isDeadlineReached } from "./orderValidation";
import type { DailyLine, DailyLineInput, DailyOrder, MenuProduct } from "@/types/dailyOrder";

export const requiredTextSchema = z.string({ error: "請輸入文字" }).trim().min(1, "請填寫名稱");
export const menuPriceSchema = z.number({ error: "請輸入有效數字" }).int("金額必須為整數分").min(0, "價格不可為負數");
const uniqueIds = (values: { id: string }[]) => new Set(values.map(value => value.id)).size === values.length;
export const optionGroupSchema = z.object({
  id: requiredTextSchema, name: requiredTextSchema, selection: z.enum(["single", "multiple"], { error: "選擇方式無效" }), required: z.boolean({ error: "請選擇是否必填" }),
  defaultValueIds: z.array(requiredTextSchema),
  values: z.array(z.object({ id: requiredTextSchema, name: requiredTextSchema, extraPrice: menuPriceSchema })).min(1, "至少新增一個選項").refine(uniqueIds, "選項代碼不可重複"),
}).refine(group => new Set(group.defaultValueIds).size === group.defaultValueIds.length &&
  group.defaultValueIds.every(id => group.values.some(value => value.id === id)) &&
  (group.selection === "multiple" || group.defaultValueIds.length <= 1), "預設選項無效");
export const dailyOrderInputSchema = z.object({
  name: requiredTextSchema, storeName: requiredTextSchema, category: z.enum(["drink", "lunch", "tea", "other"], { error: "商品分類無效" }),
  deadline: z.iso.datetime({ offset: true, error: "截止時間格式不正確" }), note: z.string({ error: "請輸入文字" }).trim(),
  products: z.array(z.object({ id: requiredTextSchema, name: requiredTextSchema, price: menuPriceSchema,
    optionGroups: z.array(optionGroupSchema).refine(uniqueIds, "選項群組代碼不可重複"),
  })).min(1, "至少需要一個菜單品項").refine(uniqueIds, "品項代碼不可重複"),
});
export const dailyLineInputSchema = z.object({
  productId: requiredTextSchema, quantity: z.number({ error: "請輸入有效數字" }).int("數量必須是正整數").positive("數量必須是正整數"),
  selections: z.record(z.string({ error: "請輸入文字" }), z.array(requiredTextSchema)), note: z.string({ error: "請輸入文字" }).trim(),
});
export const nicknameSchema = requiredTextSchema.max(40, "暱稱最多 40 字");
export function assertDailyOpen(order: DailyOrder, now: Date) {
  if (order.status !== "open" || isDeadlineReached(order.deadline, now)) throw new Error("訂單已截止或取消，無法變更訂購");
}
export function assertDailyHost(order: DailyOrder, actorId: string) {
  if (order.hostId !== actorId) throw new Error("只有發起人可以管理訂單");
}
export function safeAmount(amount: number): number {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error("金額超出可計算範圍");
  return amount;
}
/**
 * 切換品項後重新檢查選項：共用群組代碼相同，仍適用的選擇予以保留，其餘改回該品項的預設值。
 * 單選群組若原選項已不提供，也會回到預設，避免送出不存在的客製化內容。
 */
export function reconcileSelections(product: MenuProduct, previous: Record<string, string[]> = {}): Record<string, string[]> {
  return Object.fromEntries(product.optionGroups.map(group => {
    const selected = previous[group.id];
    const valid = selected?.filter(id => group.values.some(value => value.id === id));
    const isUsable = valid !== undefined && (valid.length > 0 || (selected?.length === 0 && !group.required));
    return [group.id, isUsable ? valid : group.defaultValueIds];
  }));
}
/** 找出尚未完成的必填群組名稱，供介面在送出前提示。 */
export function getMissingGroupNames(product: MenuProduct, selections: Record<string, string[]>): string[] {
  return product.optionGroups.filter(group => group.required && !selections[group.id]?.length).map(group => group.name);
}
/** 選擇尚未完成時也能即時估價；修改既有明細時採用原價格快照。 */
export function estimateUnitPrice(product: MenuProduct, selections: Record<string, string[]>, previous?: DailyLine): number {
  const extras = product.optionGroups.flatMap(group => group.values
    .filter(value => selections[group.id]?.includes(value.id))
    .map(value => previous?.selectedOptions.find(option => option.groupId === group.id && option.valueId === value.id)?.extraPrice ?? value.extraPrice));
  return safeAmount(extras.reduce((sum, extra) => sum + extra, previous?.basePrice ?? product.price));
}
/** 修改時使用原價格快照，避免菜單日後調價影響既有明細。 */
export function priceDailyLine(product: MenuProduct, input: DailyLineInput, previous?: DailyLine) {
  if (Object.keys(input.selections).some(id => !product.optionGroups.some(group => group.id === id))) throw new Error("客製化群組不存在");
  const selectedOptions: DailyLine["selectedOptions"] = [];
  for (const group of product.optionGroups) {
    const ids = input.selections[group.id] ?? [];
    if ((group.required && ids.length === 0) || (group.selection === "single" && ids.length > 1) || new Set(ids).size !== ids.length) throw new Error(`請完成「${group.name}」的有效選擇`);
    for (const id of ids) {
      const value = group.values.find(value => value.id === id);
      if (!value) throw new Error("客製化選項不存在");
      const snapshot = previous?.selectedOptions.find(option => option.groupId === group.id && option.valueId === id);
      selectedOptions.push(snapshot ?? { groupId: group.id, valueId: id, name: `${group.name}：${value.name}`, extraPrice: value.extraPrice });
    }
  }
  const basePrice = previous?.basePrice ?? product.price;
  const unitPrice = safeAmount(basePrice + selectedOptions.reduce((sum, value) => sum + value.extraPrice, 0));
  safeAmount(unitPrice * input.quantity);
  return { basePrice, unitPrice, selectedOptions, productName: previous?.productName ?? product.name };
}
export const dailyOrderSchema = dailyOrderInputSchema.extend({
  id: requiredTextSchema, mode: z.literal("daily"), visibility: z.literal("private"), hostId: requiredTextSchema,
  status: z.enum(["open", "closed", "completed", "cancelled"]),
  participants: z.array(z.object({ id: requiredTextSchema, nickname: nicknameSchema, paymentStatus: z.enum(["paid", "unpaid"]) })),
  lines: z.array(dailyLineInputSchema.extend({
    id: requiredTextSchema, memberId: requiredTextSchema, productName: requiredTextSchema, basePrice: menuPriceSchema, unitPrice: menuPriceSchema,
    status: z.enum(["active", "cancelled"]),
    selectedOptions: z.array(z.object({ groupId: requiredTextSchema, valueId: requiredTextSchema, name: requiredTextSchema, extraPrice: menuPriceSchema })),
  })),
});
export const dailyDatabaseSchema = z.array(dailyOrderSchema);
