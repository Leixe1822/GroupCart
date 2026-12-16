"use client";

/**
 * 日常訂單的 Zustand 狀態：訂單清單、目前訂單、模擬身分，以及呼叫 API 的操作。
 */

import { create } from "zustand";
import { dailyOrderApi, type DailyOrderApi } from "@/services/dailyOrderApi";
import type {
  DailyOrder,
  DailyOrderInfo,
  DailyOrderInput,
  DailyLineInput,
  MenuProduct,
} from "@/types/dailyOrder";

interface DailyState {
  orders: DailyOrder[];
  currentOrder: DailyOrder | null;
  currentMemberId: string;
  isLoading: boolean;
  error: string | null;
  isLoaded: boolean;
  setMember: (id: string) => void;
  fetchOrders: () => Promise<boolean>;
  fetchOrder: (id: string) => Promise<boolean>;
  createOrder: (input: DailyOrderInput) => Promise<string | null>;
  join: (id: string, nickname: string) => Promise<boolean>;
  saveLine: (id: string, input: DailyLineInput, lineId?: string) => Promise<boolean>;
  submitCart: (id: string, nickname: string, lines: DailyLineInput[]) => Promise<boolean>;
  cancelLine: (id: string, lineId: string) => Promise<boolean>;
  setStatus: (id: string, status: "closed" | "completed" | "cancelled") => Promise<boolean>;
  setPayment: (id: string, memberId: string, status: "paid" | "unpaid") => Promise<boolean>;
  updateMenuImages: (id: string, images: string[]) => Promise<boolean>;
  updateInfo: (id: string, info: DailyOrderInfo) => Promise<boolean>;
  updateMenu: (id: string, products: MenuProduct[]) => Promise<boolean>;
  reopen: (id: string, deadline: string) => Promise<string | null>;
  removeOrder: (id: string) => Promise<boolean>;
}

export function createDailyOrderStore(api: DailyOrderApi = dailyOrderApi) {
  return create<DailyState>()((set, get) => {
    let isPending = false;
    let pendingRequest: Promise<void> | null = null;

    /** 執行一個 API 請求，統一處理載入中、錯誤與防止重複送出。 */
    async function execute(request: () => Promise<void>, shouldWait = false) {
      // 讀取等待前一個操作完成，避免路由切換時丟失初次載入；寫入仍拒絕重複提交。
      while (shouldWait && pendingRequest) await pendingRequest;
      if (isPending) return false;
      isPending = true;
      let finishRequest = () => {};
      pendingRequest = new Promise<void>((resolve) => {
        finishRequest = resolve;
      });
      set({ isLoading: true, error: null });
      try {
        await request();

        return true;
      } catch (error) {
        set({ error: error instanceof Error ? error.message : "操作失敗，請稍後再試" });

        return false;
      } finally {
        isPending = false;
        pendingRequest = null;
        set({ isLoading: false });
        finishRequest();
      }
    }

    // 修改類操作：成功後同時更新目前訂單與清單中的同一筆
    const update = (request: () => Promise<DailyOrder>) =>
      execute(async () => {
        const order = await request();
        set({
          currentOrder: order,
          orders: get().orders.map((item) => (item.id === order.id ? order : item)),
        });
      });

    /** 建立類操作（新訂單、再次開單）：成功後回傳新訂單代碼，失敗回傳 null。 */
    async function createOrder(request: () => Promise<DailyOrder>) {
      let id: string | null = null;
      await execute(async () => {
        const order = await request();
        id = order.id;
        set({ currentOrder: order, orders: [...get().orders, order] });
      });

      return id;
    }

    return {
      orders: [],
      currentOrder: null,
      currentMemberId: "daily-host",
      isLoading: false,
      error: null,
      isLoaded: false,
      // 切換模擬身分時清空清單，讓畫面重新載入該身分的訂單
      setMember: (id) => {
        if (!isPending) set({ currentMemberId: id, orders: [], isLoaded: false, error: null });
      },
      fetchOrders: () =>
        execute(async () => {
          const orders = await api.list(get().currentMemberId);
          set({ orders, isLoaded: true });
        }, true),
      fetchOrder: (id) =>
        execute(async () => {
          set({ currentOrder: null });
          const currentOrder = await api.get(id);
          set({ currentOrder });
        }, true),
      createOrder: (input) => createOrder(() => api.create(input, get().currentMemberId)),
      join: (id, nickname) => update(() => api.join(id, get().currentMemberId, nickname)),
      saveLine: (id, input, lineId) =>
        update(() => api.saveLine(id, get().currentMemberId, input, lineId)),
      submitCart: (id, nickname, lines) =>
        update(() => api.submitCart(id, get().currentMemberId, nickname, lines)),
      cancelLine: (id, lineId) => update(() => api.cancelLine(id, get().currentMemberId, lineId)),
      setStatus: (id, status) => update(() => api.setStatus(id, get().currentMemberId, status)),
      setPayment: (id, memberId, status) =>
        update(() => api.setPayment(id, get().currentMemberId, memberId, status)),
      updateMenuImages: (id, images) =>
        update(() => api.updateMenuImages(id, get().currentMemberId, images)),
      updateInfo: (id, info) => update(() => api.updateInfo(id, get().currentMemberId, info)),
      updateMenu: (id, products) =>
        update(() => api.updateMenu(id, get().currentMemberId, products)),
      reopen: (id, deadline) => createOrder(() => api.reopen(id, get().currentMemberId, deadline)),

      // 刪除成功後，同時從清單與目前訂單中移除
      removeOrder: (id) =>
        execute(async () => {
          await api.remove(id, get().currentMemberId);

          const { orders, currentOrder } = get();
          set({
            orders: orders.filter((order) => order.id !== id),
            currentOrder: currentOrder?.id === id ? null : currentOrder,
          });
        }),
    };
  });
}

export const useDailyOrderStore = createDailyOrderStore();
