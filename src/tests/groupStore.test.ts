import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMockData } from "@/mocks/groups";
import { createMockApi, type MockApi } from "@/services/mockApi";
import { createGroupStore } from "@/store/groupStore";

const now = new Date("2030-01-01T00:00:00.000Z");

let api: MockApi;

let store: ReturnType<typeof createGroupStore>;

const input = {
  groupId: "group-shampoo",
  items: [{ productId: "product-shampoo", quantity: 1 }],
  condition: { type: "unconditional" } as const,
};
beforeEach(() => {
  api = createMockApi({ delayMs: 0, now: () => now });
  store = createGroupStore(api);
});
afterEach(() => {
  vi.useRealTimers();
});

describe("團購狀態管理", () => {
  it("載入時切換狀態並同步完整資料", async () => {
    const request = store.getState().fetchGroups();
    expect(store.getState().isLoading).toBe(true);
    expect(await request).toBe(true);
    expect(store.getState()).toMatchObject({
      isLoading: false,
      error: null,
      currentMemberId: "member-sprout",
    });
    expect(store.getState().groups).toHaveLength(3);
    expect(store.getState().orders).toHaveLength(6);
  });
  it("新增、修改與取消成功後均與 API 一致且不改動舊狀態", async () => {
    await store.getState().fetchGroups();
    const previous = store.getState().orders;
    expect(await store.getState().joinGroup(input)).toBe(true);
    const order = store.getState().orders.at(-1);
    if (!order) throw new Error("參團成功後應建立訂單");
    expect(order.memberId).toBe(store.getState().currentMemberId);
    expect(previous).toHaveLength(6);
    expect(
      await store.getState().updateOrder(order.id, {
        ...input,
        items: [{ productId: "product-shampoo", quantity: 2 }],
      }),
    ).toBe(true);
    expect(order.items[0].quantity).toBe(1);
    expect(await store.getState().cancelOrder(order.id)).toBe(true);
    expect(store.getState().orders).toEqual((await api.getGroups()).orders);
    expect(store.getState().orders.at(-1)?.status).toBe("cancelled");
  });
  it("建立團購使用目前團員作為主揪並同步列表", async () => {
    expect(await store.getState().createGroup(createMockData(now).groups[0])).toBe(true);
    expect(store.getState().groups).toHaveLength(4);
    expect(store.getState().groups.at(-1)?.hostId).toBe(store.getState().currentMemberId);
    expect(store.getState().groups).toEqual((await api.getGroups()).groups);
  });
  it.each(["getGroups", "createOrder", "updateOrder", "cancelOrder", "createGroup"] as const)(
    "%s 失敗時保留有效資料並顯示錯誤",
    async (operation) => {
      await store.getState().fetchGroups();
      const previous = store.getState();
      api.failNext(operation);
      const actions = {
        getGroups: () => store.getState().fetchGroups(),
        createOrder: () => store.getState().joinGroup(input),
        updateOrder: () => store.getState().updateOrder("order-shampoo-1", input),
        cancelOrder: () => store.getState().cancelOrder("order-shampoo-1"),
        createGroup: () => store.getState().createGroup(createMockData(now).groups[0]),
      };
      expect(await actions[operation]()).toBe(false);
      expect(store.getState().groups).toBe(previous.groups);
      expect(store.getState().orders).toBe(previous.orders);
      expect(store.getState()).toMatchObject({
        isLoading: false,
        error: "模擬 API 請求失敗，請稍後再試",
      });
      store.getState().clearError();
      expect(store.getState().error).toBeNull();
      expect(await actions[operation]()).toBe(true);
    },
  );
  it("業務驗證失敗也保留既有資料", async () => {
    await store.getState().fetchGroups();
    const previous = store.getState().orders;
    expect(
      await store
        .getState()
        .joinGroup({ ...input, items: [{ productId: "product-shampoo", quantity: 100 }] }),
    ).toBe(false);
    expect(store.getState().error).toBe("認購數量超過剩餘數量");
    expect(store.getState().orders).toBe(previous);
  });
  it("請求延遲期間拒絕重複提交與交錯讀取", async () => {
    vi.useFakeTimers();
    api = createMockApi({ delayMs: 200, now: () => now });
    store = createGroupStore(api);
    const request = store.getState().joinGroup(input);
    expect(await store.getState().joinGroup(input)).toBe(false);
    expect(await store.getState().fetchGroups()).toBe(false);
    await vi.advanceTimersByTimeAsync(199);
    expect(store.getState().isLoading).toBe(true);
    expect(store.getState().orders).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(await request).toBe(true);
    expect(store.getState().orders).toHaveLength(7);
    expect(store.getState().isLoading).toBe(false);
  });
  it("讀取期間拒絕寫入，完成後可重新提交", async () => {
    const request = store.getState().fetchGroups();
    expect(await store.getState().joinGroup(input)).toBe(false);
    expect(await request).toBe(true);
    expect(await store.getState().joinGroup(input)).toBe(true);
    expect(store.getState().orders).toHaveLength(7);
  });
});
