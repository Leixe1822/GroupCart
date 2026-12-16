/**
 * 菜單草稿與範本的資料型別。
 */

import type { DailyCategory, OptionGroup } from "./dailyOrder";

/**
 * 發起人編輯中的品項。`overrides` 以共用群組代碼為鍵：
 * 值為群組時代表此品項單獨設定，`null` 代表此品項不提供該群組，沒有鍵則沿用共用群組。
 * 鍵不在共用群組中時，代表此品項自有的群組（由既有訂單的菜單轉成草稿時使用）。
 */
export interface MenuDraftProduct {
  id: string;
  name: string;
  price: number;
  overrides: Record<string, OptionGroup | null>;
}

export interface MenuDraft {
  products: MenuDraftProduct[];
  sharedGroups: OptionGroup[];
}

export interface MenuTemplate extends MenuDraft {
  id: string;
  name: string;
  category: DailyCategory;
}
