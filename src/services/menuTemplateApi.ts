/**
 * 菜單範本的模擬 API：資料存在瀏覽器 localStorage。
 */

import { z } from "zod";
import { menuDraftSchema } from "@/lib/menuDraft";
import { requiredTextSchema } from "@/lib/dailyOrderValidation";
import { parseInput } from "@/lib/validation";
import type { MenuTemplate } from "@/types/menuTemplate";
import { createMockRequest } from "./mockRequest";

const menuTemplateInputSchema = menuDraftSchema.extend({
  name: requiredTextSchema.max(40, "範本名稱最多 40 字"),
  category: z.enum(["drink", "lunch", "tea", "other"], { error: "商品分類無效" }),
});

const templateDatabaseSchema = z.array(menuTemplateInputSchema.extend({ id: requiredTextSchema }));

interface Options {
  delayMs?: number;
  storage?: { read: () => string | null; write: (value: string) => void };
}

/** 使用者自訂的常用菜單；沿用日常訂單的延遲、驗證與瀏覽器儲存方式。 */
export function createMenuTemplateApi({ delayMs = 200, storage }: Options = {}) {
  let database: MenuTemplate[] | null = null;
  const requests = createMockRequest<"list" | "save" | "remove">(delayMs);

  /** 讀出範本：有 storage 時每次都讀最新資料，避免多分頁互相覆蓋。 */
  function load(): MenuTemplate[] {
    if (database && !storage) return database;
    const saved = storage?.read();
    database = saved ? parseInput(templateDatabaseSchema, JSON.parse(saved)) : [];

    return database;
  }

  /** 存回 localStorage 並更新記憶體中的資料。 */
  function commit(next: MenuTemplate[]) {
    storage?.write(JSON.stringify(next));
    database = next;

    return structuredClone(next);
  }

  return {
    failNext: requests.failNext,
    async list() {
      await requests.request("list");

      return structuredClone(load());
    },
    async save(input: Omit<MenuTemplate, "id">) {
      const valid = parseInput(menuTemplateInputSchema, input);
      await requests.request("save");

      return commit([...load(), { ...structuredClone(valid), id: crypto.randomUUID() }]);
    },
    async remove(id: string) {
      await requests.request("remove");

      return commit(load().filter((template) => template.id !== id));
    },
  };
}

export type MenuTemplateApi = ReturnType<typeof createMenuTemplateApi>;

const STORAGE_KEY = "groupcart-menu-templates-v1";

export const menuTemplateApi = createMenuTemplateApi({
  storage: {
    read: () => (typeof window === "undefined" ? null : window.localStorage.getItem(STORAGE_KEY)),
    write: (value) => window.localStorage.setItem(STORAGE_KEY, value),
  },
});
