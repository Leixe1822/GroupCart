"use client";

/**
 * 菜單範本的 Zustand 狀態。
 */

import { create } from "zustand";
import { menuTemplateApi, type MenuTemplateApi } from "@/services/menuTemplateApi";
import type { MenuTemplate } from "@/types/menuTemplate";

interface MenuTemplateState {
  templates: MenuTemplate[];
  isLoading: boolean;
  error: string | null;
  fetchTemplates: () => Promise<boolean>;
  saveTemplate: (input: Omit<MenuTemplate, "id">) => Promise<boolean>;
  removeTemplate: (id: string) => Promise<boolean>;
}

export function createMenuTemplateStore(api: MenuTemplateApi = menuTemplateApi) {
  return create<MenuTemplateState>()((set, get) => {
    /** 執行一個 API 請求，統一處理載入中與錯誤；請求中時拒絕重複送出。 */
    async function execute(request: () => Promise<MenuTemplate[]>): Promise<boolean> {
      if (get().isLoading) return false;
      set({ isLoading: true, error: null });
      try {
        set({ templates: await request() });

        return true;
      } catch (error) {
        set({ error: error instanceof Error ? error.message : "操作失敗，請稍後再試" });

        return false;
      } finally {
        set({ isLoading: false });
      }
    }

    return {
      templates: [],
      isLoading: false,
      error: null,
      fetchTemplates: () => execute(() => api.list()),
      saveTemplate: (input) => execute(() => api.save(input)),
      removeTemplate: (id) => execute(() => api.remove(id)),
    };
  });
}

export const useMenuTemplateStore = createMenuTemplateStore();
