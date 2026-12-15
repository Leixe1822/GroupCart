/**
 * 建立訂單時編輯中的菜單：品項、共用客製化群組，以及個別品項的覆寫設定。
 */

import { z } from "zod";
import type { MenuProduct, OptionGroup } from "@/types/dailyOrder";
import type { MenuDraft, MenuDraftProduct } from "@/types/menuTemplate";
import { optionGroupSchema, menuPriceSchema, requiredTextSchema } from "./dailyOrderValidation";

/** 建立一個新的空白品項。 */
export function createDraftProduct(name = "", price = 0): MenuDraftProduct {
  return { id: crypto.randomUUID(), name, price, overrides: {} };
}

/** 建立一個新的客製化群組（預設單選、非必填、一個選項）。 */
export function createOptionGroup(): OptionGroup {
  return {
    id: crypto.randomUUID(),
    name: "新選項",
    selection: "single",
    required: false,
    defaultValueIds: [],
    values: [{ id: crypto.randomUUID(), name: "選項一", extraPrice: 0 }],
  };
}

/** 取得品項實際使用的群組；回傳 null 代表該品項不提供。 */
export function resolveOptionGroup(
  product: MenuDraftProduct | undefined,
  sharedGroup: OptionGroup,
): OptionGroup | null {
  const override = product?.overrides[sharedGroup.id];

  return override === undefined ? sharedGroup : override;
}

/** 建立訂單時才把共用群組展開到各品項，讓參與者端與價格驗證沿用既有結構。 */
export function resolveMenuProducts(draft: MenuDraft): MenuProduct[] {
  return draft.products.map(({ id, name, price, overrides }) => ({
    id,
    name,
    price,
    optionGroups: draft.sharedGroups
      .map((group) => resolveOptionGroup({ id, name, price, overrides }, group))
      .filter((group) => group !== null),
  }));
}

/** 設定某品項對某群組的覆寫：傳 undefined 代表改回沿用共用設定。 */
export function setProductOverride(
  draft: MenuDraft,
  productId: string,
  groupId: string,
  override: OptionGroup | null | undefined,
): MenuDraft {
  return {
    ...draft,
    products: draft.products.map((product) => {
      if (product.id !== productId) return product;
      const overrides = { ...product.overrides };
      if (override === undefined) delete overrides[groupId];
      else overrides[groupId] = override;

      return { ...product, overrides };
    }),
  };
}

/** 移除共用群組時一併清除各品項的覆寫，避免範本留下找不到來源的設定。 */
export function removeSharedGroup(draft: MenuDraft, groupId: string): MenuDraft {
  return {
    sharedGroups: draft.sharedGroups.filter((group) => group.id !== groupId),
    products: draft.products.map((product) => {
      const overrides = { ...product.overrides };
      delete overrides[groupId];

      return { ...product, overrides };
    }),
  };
}

/** 套用範本時重新產生品項代碼，避免同一範本重複加入後代碼衝突；群組代碼需與覆寫對應，因此保留。 */
export function cloneMenuDraft({ products, sharedGroups }: MenuDraft): MenuDraft {
  const copy = structuredClone({ products, sharedGroups });

  return {
    ...copy,
    products: copy.products.map((product) => ({ ...product, id: crypto.randomUUID() })),
  };
}

// 檢查清單裡的 id 沒有重複
const hasUniqueIds = (items: { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

export const menuDraftSchema = z.object({
  products: z
    .array(
      z.object({
        id: requiredTextSchema,
        name: requiredTextSchema,
        price: menuPriceSchema,
        overrides: z.record(z.string(), optionGroupSchema.nullable()),
      }),
    )
    .min(1, "至少需要一個菜單品項")
    .refine(hasUniqueIds, "品項代碼不可重複"),
  sharedGroups: z.array(optionGroupSchema).refine(hasUniqueIds, "選項群組代碼不可重複"),
});

/** 回傳第一個需要修正的問題；null 代表可以進入下一步。 */
export function getMenuDraftError(draft: MenuDraft): string | null {
  if (draft.products.length === 0) return "至少需要一個菜單品項";
  if (draft.products.some((product) => !product.name.trim())) return "請填寫每個品項的名稱";
  const invalidGroup = resolveMenuProducts(draft)
    .flatMap((product) => product.optionGroups)
    .find((group) => !optionGroupSchema.safeParse(group).success);
  if (invalidGroup)
    return `「${invalidGroup.name.trim() || "未命名群組"}」需要名稱，且至少一個已命名的選項`;

  return menuDraftSchema.safeParse(draft).error?.issues[0]?.message ?? null;
}
