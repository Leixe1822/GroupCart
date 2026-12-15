import { describe, expect, test } from "vitest";
import { createMockData } from "@/mocks/groups";
import { createMockApi } from "@/services/mockApi";
import { createGroupStore } from "@/store/groupStore";
import {
  formatGroupDeadline,
  getGroupStatusLabel,
  getProductProgress,
  isGroupAcceptingOrders,
} from "@/lib/groupPresentation";

const now = new Date("2030-01-01T00:00:00Z");

describe("團購卡片資料呈現", () => {
  test("各商品依單件容量分別計算，條件式待確認訂單仍占用容量", () => {
    const { groups, orders } = createMockData(now);
    expect(getProductProgress(groups[0], orders)[0]).toMatchObject({
      subscribedQuantity: 4,
      capacity: 12,
    });
    expect(getProductProgress(groups[1], orders)[0]).toMatchObject({
      subscribedQuantity: 9,
      capacity: 12,
      percentage: 75,
    });
    expect(getProductProgress(groups[2], orders)).toMatchObject([
      { subscribedQuantity: 3, capacity: 20, percentage: 15 },
      { subscribedQuantity: 3, capacity: 10, percentage: 30 },
    ]);
  });

  test("排除取消與其他團購的訂單，保留已確認訂單", () => {
    const { groups, orders } = createMockData(now);
    orders[0].status = "cancelled";
    orders[1].status = "confirmed";
    orders.push({ ...orders[1], id: "another-group-order", groupId: "another-group" });
    expect(getProductProgress(groups[0], orders)[0].subscribedQuantity).toBe(2);
  });

  test("沒有認購時為零，滿額時進度為百分之百", () => {
    const { groups, orders } = createMockData(now);
    expect(getProductProgress(groups[0], [])[0].percentage).toBe(0);
    orders[0].items[0].quantity = 10;
    expect(getProductProgress(groups[0], orders)[0].percentage).toBe(100);
  });

  test("截止當下不再列為開放中，不覆寫原始狀態", () => {
    const group = createMockData(now).groups[0];
    expect(isGroupAcceptingOrders(group, now)).toBe(true);
    expect(isGroupAcceptingOrders(group, new Date(group.deadline))).toBe(false);
    expect(getGroupStatusLabel(group, new Date(group.deadline))).toBe("已截止");
    expect(group.status).toBe("open");
  });

  test.each([
    ["closed", "已結團"],
    ["completed", "已完成"],
    ["cancelled", "已取消"],
  ] as const)("%s 不列入開放團購且保留正確標籤", (status, label) => {
    const group = { ...createMockData(now).groups[0], status };
    expect(isGroupAcceptingOrders(group, now)).toBe(false);
    expect(getGroupStatusLabel(group, now)).toBe(label);
  });

  test("截止時間固定顯示台北時區", () => {
    expect(formatGroupDeadline("2030-01-01T18:30:00Z")).toMatch(/2030\/01\/02\s02:30/);
  });

  test("Store 讀取、失敗重試及取消後的快照能直接產生最新進度", async () => {
    const api = createMockApi({ delayMs: 0, now: () => now });
    const store = createGroupStore(api);
    api.failNext("getGroups");
    expect(await store.getState().fetchGroups()).toBe(false);
    expect(await store.getState().fetchGroups()).toBe(true);
    const loaded = store.getState();
    expect(getProductProgress(loaded.groups[0], loaded.orders)[0].subscribedQuantity).toBe(4);
    await store.getState().cancelOrder("order-shampoo-1");
    const updated = store.getState();
    expect(getProductProgress(updated.groups[0], updated.orders)[0].subscribedQuantity).toBe(2);
  });
});
