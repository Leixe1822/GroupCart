"use client";

/**
 * 團購的 Zustand 狀態：團購、訂單、團員、載入與錯誤狀態，以及呼叫 API 的操作。
 */

import { create } from "zustand";
import { DEFAULT_MEMBER_ID } from "@/mocks/groups";
import { mockApi, type MockApi } from "@/services/mockApi";
import type {
  CreateGroupInput,
  CreateOrderInput,
  Group,
  GroupSnapshot,
  Member,
  Order,
  UpdateOrderInput,
} from "@/types/group";

export interface GroupState {
  groups: Group[];
  orders: Order[];
  members: Member[];
  currentMemberId: string;
  isLoading: boolean;
  error: string | null;
  fetchGroups: () => Promise<boolean>;
  createGroup: (input: Omit<CreateGroupInput, "hostId">) => Promise<boolean>;
  joinGroup: (input: Omit<CreateOrderInput, "memberId">) => Promise<boolean>;
  updateOrder: (orderId: string, input: UpdateOrderInput) => Promise<boolean>;
  cancelOrder: (orderId: string) => Promise<boolean>;
  clearError: () => void;
}

/** 工廠供測試建立獨立狀態；正式頁面日後僅於客戶端使用共用實例。 */
export function createGroupStore(api: MockApi = mockApi, currentMemberId = DEFAULT_MEMBER_ID) {
  return create<GroupState>()((set, get) => {
    // 單一請求鎖同時涵蓋讀寫；忙碌時回傳 false，避免重複提交及舊回應覆寫新狀態。
    let isRequestPending = false;

    async function executeRequest(request: () => Promise<GroupSnapshot>): Promise<boolean> {
      if (isRequestPending) {
        return false;
      }
      isRequestPending = true;
      set({
        isLoading: true,
        error: null,
      });
      try {
        const snapshot = await request();
        set({
          groups: snapshot.groups,
          orders: snapshot.orders,
          members: snapshot.members,
          error: null,
        });

        return true;
      } catch (error) {
        set({ error: error instanceof Error ? error.message : "操作失敗，請稍後再試" });

        return false;
      } finally {
        isRequestPending = false;
        set({ isLoading: false });
      }
    }

    return {
      groups: [],
      orders: [],
      members: [],
      currentMemberId,
      isLoading: false,
      error: null,
      fetchGroups: () => executeRequest(() => api.getGroups()),
      createGroup: (input) =>
        executeRequest(() =>
          api.createGroup({
            ...input,
            hostId: get().currentMemberId,
          }),
        ),
      joinGroup: (input) =>
        executeRequest(() =>
          api.createOrder({
            ...input,
            memberId: get().currentMemberId,
          }),
        ),
      updateOrder: (orderId, input) => executeRequest(() => api.updateOrder(orderId, input)),
      cancelOrder: (orderId) => executeRequest(() => api.cancelOrder(orderId)),
      clearError: () => set({ error: null }),
    };
  });
}

export const useGroupStore = createGroupStore();
