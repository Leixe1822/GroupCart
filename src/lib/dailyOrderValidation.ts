/**
 * 日常訂單的資料驗證（Zod）與業務規則：是否可修改、誰是發起人、價格計算。
 */

import { z } from "zod";
import { getDeadlineError } from "./deadline";
import { isDeadlineReached } from "./orderValidation";
import { MAX_MENU_IMAGES } from "./groupImages";
import { imageDataUrlSchema } from "./validation";
import type { DailyLine, DailyLineInput, DailyOrder, MenuProduct } from "@/types/dailyOrder";

// ---- 共用欄位規則 ----
export const requiredTextSchema = z.string({ error: "請輸入文字" }).trim().min(1, "請填寫名稱");

export const menuPriceSchema = z
  .number({ error: "請輸入有效數字" })
  .int("金額必須為整數分")
  .min(0, "價格不可為負數");

const uniqueIds = (values: { id: string }[]) =>
  new Set(values.map((value) => value.id)).size === values.length;

/** 客製化群組（例如甜度）：至少一個選項，預設值必須存在且單選最多一個。 */
export const optionGroupSchema = z
  .object({
    id: requiredTextSchema,
    name: requiredTextSchema,
    selection: z.enum(["single", "multiple"], { error: "選擇方式無效" }),
    required: z.boolean({ error: "請選擇是否必填" }),
    defaultValueIds: z.array(requiredTextSchema),
    values: z
      .array(
        z.object({ id: requiredTextSchema, name: requiredTextSchema, extraPrice: menuPriceSchema }),
      )
      .min(1, "至少新增一個選項")
      .refine(uniqueIds, "選項代碼不可重複"),
  })
  .refine(
    (group) =>
      new Set(group.defaultValueIds).size === group.defaultValueIds.length &&
      group.defaultValueIds.every((id) => group.values.some((value) => value.id === id)) &&
      (group.selection === "multiple" || group.defaultValueIds.length <= 1),
    "預設選項無效",
  );

export const nicknameSchema = requiredTextSchema.max(40, "暱稱最多 40 字");

/** 建立日常訂單時的輸入格式。 */
export const dailyOrderInputSchema = z.object({
  name: requiredTextSchema,
  storeName: requiredTextSchema,
  category: z.enum(["drink", "lunch", "tea", "other"], { error: "商品分類無效" }),
  deadline: z.iso.datetime({ offset: true, error: "截止時間格式不正確" }),
  note: z.string({ error: "請輸入文字" }).trim(),
  products: z
    .array(
      z.object({
        id: requiredTextSchema,
        name: requiredTextSchema,
        price: menuPriceSchema,
        optionGroups: z.array(optionGroupSchema).refine(uniqueIds, "選項群組代碼不可重複"),
      }),
    )
    .min(1, "至少需要一個菜單品項")
    .refine(uniqueIds, "品項代碼不可重複"),
  hostName: nicknameSchema.optional(),
  menuImages: z
    .array(imageDataUrlSchema, { error: "圖片清單必須是陣列" })
    .max(MAX_MENU_IMAGES, `菜單照片最多 ${MAX_MENU_IMAGES} 張`)
    .optional(),
});

/** 編輯訂單基本資料時的輸入格式，規則與建立時相同。 */
export const dailyOrderInfoSchema = dailyOrderInputSchema.pick({
  name: true,
  storeName: true,
  note: true,
  hostName: true,
  deadline: true,
});

/** 建立與編輯表單共用：檢查基本資料的必填欄位與截止時間；null 代表有效。 */
export function getOrderInfoError(info: {
  name: string;
  hostName: string;
  storeName: string;
  deadline: string;
}): string | null {
  if (!info.name.trim()) return "請填寫訂單名稱";
  if (!info.hostName.trim()) return "請填寫你的名字";
  if (!info.storeName.trim()) return "請填寫店家名稱";

  return getDeadlineError(info.deadline, new Date());
}

/** 參與者點一個品項時的輸入格式。 */
export const dailyLineInputSchema = z.object({
  productId: requiredTextSchema,
  quantity: z
    .number({ error: "請輸入有效數字" })
    .int("數量必須是正整數")
    .positive("數量必須是正整數"),
  selections: z.record(z.string({ error: "請輸入文字" }), z.array(requiredTextSchema)),
  note: z.string({ error: "請輸入文字" }).trim(),
});

/** 訂單必須還在訂購中且未截止，才能新增或修改明細。 */
export function assertDailyOpen(order: DailyOrder, now: Date) {
  if (order.status !== "open" || isDeadlineReached(order.deadline, now))
    throw new Error("訂單已截止或取消，無法變更訂購");
}

/** 只有發起人能管理訂單（截單、收款等）。 */
export function assertDailyHost(order: DailyOrder, actorId: string) {
  if (order.hostId !== actorId) throw new Error("只有發起人可以管理訂單");
}

/** 有效明細用到的品項代碼；這些品項已有人點，不能再修改或刪除。 */
export function getOrderedProductIds(order: DailyOrder): string[] {
  const activeLines = order.lines.filter((line) => line.status === "active");

  return [...new Set(activeLines.map((line) => line.productId))];
}

/** 已有人點的品項必須原封不動保留在新菜單中，否則丟出錯誤。 */
export function assertOrderedProductsUnchanged(order: DailyOrder, products: MenuProduct[]) {
  for (const id of getOrderedProductIds(order)) {
    const current = order.products.find((product) => product.id === id);
    const next = products.find((product) => product.id === id);

    // 兩邊都經過同一份 Zod 格式解析，欄位順序一致，可以直接比對序列化結果
    if (current && JSON.stringify(current) !== JSON.stringify(next))
      throw new Error(`「${current.name}」已有人點，無法修改或刪除`);
  }
}

/** 確認金額是非負的安全整數；超出範圍就丟出錯誤，避免金額計算出錯。 */
export function safeAmount(amount: number): number {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error("金額超出可計算範圍");

  return amount;
}
/**
 * 切換品項後重新檢查選項：共用群組代碼相同，仍適用的選擇予以保留，其餘改回該品項的預設值。
 * 單選群組若原選項已不提供，也會回到預設，避免送出不存在的客製化內容。
 */
export function reconcileSelections(
  product: MenuProduct,
  previous: Record<string, string[]> = {},
): Record<string, string[]> {
  return Object.fromEntries(
    product.optionGroups.map((group) => {
      const selected = previous[group.id];
      const valid = selected?.filter((id) => group.values.some((value) => value.id === id));
      const isUsable =
        valid !== undefined && (valid.length > 0 || (selected?.length === 0 && !group.required));

      return [group.id, isUsable ? valid : group.defaultValueIds];
    }),
  );
}
/** 找出尚未完成的必填群組名稱，供介面在送出前提示。 */
export function getMissingGroupNames(
  product: MenuProduct,
  selections: Record<string, string[]>,
): string[] {
  return product.optionGroups
    .filter((group) => group.required && !selections[group.id]?.length)
    .map((group) => group.name);
}
/** 選擇尚未完成時也能即時估價；修改既有明細時採用原價格快照。 */
export function estimateUnitPrice(
  product: MenuProduct,
  selections: Record<string, string[]>,
  previous?: DailyLine,
): number {
  const extras = product.optionGroups.flatMap((group) =>
    group.values
      .filter((value) => selections[group.id]?.includes(value.id))
      .map(
        (value) =>
          previous?.selectedOptions.find(
            (option) => option.groupId === group.id && option.valueId === value.id,
          )?.extraPrice ?? value.extraPrice,
      ),
  );

  return safeAmount(
    extras.reduce((sum, extra) => sum + extra, previous?.basePrice ?? product.price),
  );
}
/** 修改時使用原價格快照，避免菜單日後調價影響既有明細。 */
export function priceDailyLine(product: MenuProduct, input: DailyLineInput, previous?: DailyLine) {
  // 送來的群組必須都存在於這個品項
  const hasUnknownGroup = Object.keys(input.selections).some(
    (id) => !product.optionGroups.some((group) => group.id === id),
  );
  if (hasUnknownGroup) throw new Error("客製化群組不存在");

  const selectedOptions: DailyLine["selectedOptions"] = [];

  for (const group of product.optionGroups) {
    const ids = input.selections[group.id] ?? [];

    // 必填沒選、單選卻選了多個、或重複選同一項，都視為無效
    const isMissingRequired = group.required && ids.length === 0;
    const hasTooManyForSingle = group.selection === "single" && ids.length > 1;
    const hasDuplicate = new Set(ids).size !== ids.length;
    if (isMissingRequired || hasTooManyForSingle || hasDuplicate) {
      throw new Error(`請完成「${group.name}」的有效選擇`);
    }

    for (const id of ids) {
      const value = group.values.find((value) => value.id === id);
      if (!value) throw new Error("客製化選項不存在");

      // 修改既有明細時沿用當初的選項快照（名稱與加價），不受菜單之後改價影響
      const snapshot = previous?.selectedOptions.find(
        (option) => option.groupId === group.id && option.valueId === id,
      );
      selectedOptions.push(
        snapshot ?? {
          groupId: group.id,
          valueId: id,
          name: `${group.name}：${value.name}`,
          extraPrice: value.extraPrice,
        },
      );
    }
  }

  // 單價 = 品項基本價 + 所有選項加價；再確認乘上數量後不會超出安全範圍
  const basePrice = previous?.basePrice ?? product.price;
  const unitPrice = safeAmount(
    basePrice + selectedOptions.reduce((sum, value) => sum + value.extraPrice, 0),
  );
  safeAmount(unitPrice * input.quantity);

  return {
    basePrice,
    unitPrice,
    selectedOptions,
    productName: previous?.productName ?? product.name,
  };
}

export const dailyOrderSchema = dailyOrderInputSchema.extend({
  id: requiredTextSchema,
  mode: z.literal("daily"),
  visibility: z.literal("private"),
  hostId: requiredTextSchema,
  status: z.enum(["open", "closed", "completed", "cancelled"]),
  participants: z.array(
    z.object({
      id: requiredTextSchema,
      nickname: nicknameSchema,
      paymentStatus: z.enum(["paid", "unpaid"]),
    }),
  ),
  lines: z.array(
    dailyLineInputSchema.extend({
      id: requiredTextSchema,
      memberId: requiredTextSchema,
      productName: requiredTextSchema,
      basePrice: menuPriceSchema,
      unitPrice: menuPriceSchema,
      status: z.enum(["active", "cancelled"]),
      selectedOptions: z.array(
        z.object({
          groupId: requiredTextSchema,
          valueId: requiredTextSchema,
          name: requiredTextSchema,
          extraPrice: menuPriceSchema,
        }),
      ),
    }),
  ),
});

export const dailyDatabaseSchema = z.array(dailyOrderSchema);
