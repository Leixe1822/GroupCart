"use client";
import { create } from "zustand";
import { dailyOrderApi, type DailyOrderApi } from "@/services/dailyOrderApi";
import type { DailyOrder, DailyOrderInput, DailyLineInput } from "@/types/dailyOrder";

interface DailyState {
  orders: DailyOrder[]; currentOrder: DailyOrder | null; currentMemberId: string;
  isLoading: boolean; error: string | null; isLoaded: boolean;
  setMember: (id: string) => void;
  fetchOrders: () => Promise<boolean>; fetchOrder: (id: string) => Promise<boolean>;
  createOrder: (input: DailyOrderInput) => Promise<string | null>;
  join: (id: string, nickname: string) => Promise<boolean>;
  saveLine: (id: string, input: DailyLineInput, lineId?: string) => Promise<boolean>;
  submitCart: (id: string, nickname: string, lines: DailyLineInput[]) => Promise<boolean>;
  cancelLine: (id: string, lineId: string) => Promise<boolean>;
  setStatus: (id: string, status: "closed" | "completed" | "cancelled") => Promise<boolean>;
  setPayment: (id: string, memberId: string, status: "paid" | "unpaid") => Promise<boolean>;
  reopen: (id: string, deadline: string) => Promise<string | null>;
}
export function createDailyOrderStore(api: DailyOrderApi = dailyOrderApi) {
  return create<DailyState>()((set, get) => {
    let isPending = false;
    let pendingRequest: Promise<void> | null = null;
    async function execute(request: () => Promise<void>, shouldWait = false) {
      // 讀取等待前一個操作完成，避免路由切換時丟失初次載入；寫入仍拒絕重複提交。
      while (shouldWait && pendingRequest) await pendingRequest;
      if (isPending) return false;
      isPending = true;
      let finishRequest = () => {};
      pendingRequest = new Promise<void>(resolve => { finishRequest = resolve; });
      set({ isLoading: true, error: null });
      try { await request(); return true; }
      catch (error) { set({ error: error instanceof Error ? error.message : "操作失敗，請稍後再試" }); return false; }
      finally { isPending = false; pendingRequest = null; set({ isLoading: false }); finishRequest(); }
    }
    const update = (request: () => Promise<DailyOrder>) => execute(async () => {
      const order = await request();
      set({ currentOrder: order, orders: get().orders.map(item => item.id === order.id ? order : item) });
    });
    async function createOrder(request: () => Promise<DailyOrder>) {
      let id: string | null = null;
      await execute(async () => { const order = await request(); id = order.id; set({ currentOrder: order, orders: [...get().orders, order] }); });
      return id;
    }
    return {
      orders: [], currentOrder: null, currentMemberId: "daily-host", isLoading: false, error: null, isLoaded: false,
      setMember: id => { if (!isPending) set({ currentMemberId: id, orders: [], isLoaded: false, error: null }); },
      fetchOrders: () => execute(async () => { const orders = await api.list(get().currentMemberId); set({ orders, isLoaded: true }); }, true),
      fetchOrder: id => execute(async () => { set({ currentOrder: null }); const currentOrder = await api.get(id); set({ currentOrder }); }, true),
      createOrder: input => createOrder(() => api.create(input, get().currentMemberId)),
      join: (id, nickname) => update(() => api.join(id, get().currentMemberId, nickname)),
      saveLine: (id, input, lineId) => update(() => api.saveLine(id, get().currentMemberId, input, lineId)),
      submitCart: (id, nickname, lines) => update(() => api.submitCart(id, get().currentMemberId, nickname, lines)),
      cancelLine: (id, lineId) => update(() => api.cancelLine(id, get().currentMemberId, lineId)),
      setStatus: (id, status) => update(() => api.setStatus(id, get().currentMemberId, status)),
      setPayment: (id, memberId, status) => update(() => api.setPayment(id, get().currentMemberId, memberId, status)),
      reopen: (id, deadline) => createOrder(() => api.reopen(id, get().currentMemberId, deadline)),
    };
  });
}
export const useDailyOrderStore = createDailyOrderStore();
