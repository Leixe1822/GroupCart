import { beforeEach, describe, expect, it } from "vitest";
import { createMockData } from "@/mocks/groups";
import { createMockApi, type MockApi } from "@/services/mockApi";
import type { CreateOrderInput, GroupSnapshot } from "@/types/group";

const fixedNow = new Date("2030-01-01T00:00:00.000Z");

let clock: Date;

let data: GroupSnapshot;

let api: MockApi;

const input = (quantity: number): CreateOrderInput => ({
  groupId: "group-shampoo",
  memberId: "member-star",
  items: [{ productId: "product-shampoo", quantity }],
  condition: { type: "unconditional" },
});
beforeEach(() => {
  clock = new Date(fixedNow);
  data = createMockData(clock);
  api = createMockApi({ delayMs: 0, now: () => clock, initialData: data });
});

describe("模擬 API 與業務驗證", () => {
  it("取得三種情境及團購詳細資料", async () => {
    expect((await api.getGroups()).groups).toHaveLength(3);
    const detail = await api.getGroupById("group-shampoo");
    expect(detail.orders).toHaveLength(2);
    expect(detail.members).toHaveLength(2);
    await expect(api.getGroupById("missing")).rejects.toThrow("團購不存在");
  });
  it("回傳資料及初始資料不會洩漏可變參照", async () => {
    data.groups[0].name = "外部修改";
    const snapshot = await api.getGroups();
    snapshot.groups[0].name = "回傳修改";
    expect((await api.getGroups()).groups[0].name).toBe("六入洗髮精共享團");
  });
  it("建立團購後由 API 產生識別碼與開團狀態", async () => {
    const snapshot = await api.createGroup(data.groups[0]);
    expect(snapshot.groups).toHaveLength(4);
    expect(snapshot.groups[3]).toMatchObject({ status: "open", id: "group-mock-1" });
  });
  it("拒絕已截止的新團購及不存在的主揪", async () => {
    await expect(
      api.createGroup({ ...data.groups[0], deadline: fixedNow.toISOString() }),
    ).rejects.toThrow("截止時間必須晚於目前時間");
    await expect(api.createGroup({ ...data.groups[0], hostId: "missing" })).rejects.toThrow(
      "團員不存在",
    );
  });
  it("認購上限以組數乘單件數計算", async () => {
    const snapshot = await api.createOrder(input(8));
    expect(snapshot.orders.at(-1)?.items[0].quantity).toBe(8);
    await expect(api.createOrder(input(1))).rejects.toThrow("認購數量超過剩餘數量");
  });
  it("超量失敗不改動既有資料", async () => {
    await expect(api.createOrder(input(9))).rejects.toThrow("認購數量超過剩餘數量");
    expect(await api.getGroups()).toEqual(data);
  });
  it.each(["closed", "completed", "cancelled"] as const)(
    "團購狀態為 %s 時拒絕新增、修改及取消",
    async (status) => {
      data.groups[0].status = status;
      api = createMockApi({ delayMs: 0, now: () => clock, initialData: data });
      await expect(api.createOrder(input(1))).rejects.toThrow("無法變更訂單");
      await expect(api.updateOrder("order-shampoo-1", input(1))).rejects.toThrow("無法變更訂單");
      await expect(api.cancelOrder("order-shampoo-1")).rejects.toThrow("無法變更訂單");
    },
  );
  it("到達截止時間立即拒絕新增、修改及取消", async () => {
    clock = new Date(data.groups[0].deadline);
    await expect(api.createOrder(input(1))).rejects.toThrow("已截止");
    await expect(api.updateOrder("order-shampoo-1", input(1))).rejects.toThrow("已截止");
    await expect(api.cancelOrder("order-shampoo-1")).rejects.toThrow("已截止");
  });
  it("拒絕不存在的團購、商品與團員", async () => {
    await expect(api.createOrder({ ...input(1), groupId: "missing" })).rejects.toThrow(
      "團購不存在",
    );
    await expect(
      api.createOrder({ ...input(1), items: [{ productId: "product-serum", quantity: 1 }] }),
    ).rejects.toThrow("商品不存在");
    await expect(api.createOrder({ ...input(1), memberId: "missing" })).rejects.toThrow(
      "團員不存在",
    );
  });
  it("修改訂單時排除原數量，恰好補滿上限仍可成功", async () => {
    const snapshot = await api.updateOrder("order-shampoo-1", input(10));
    expect(snapshot.orders[0].items[0].quantity).toBe(10);
    await expect(api.updateOrder("order-shampoo-1", input(11))).rejects.toThrow("超過剩餘數量");
    expect((await api.getGroups()).orders[0].items[0].quantity).toBe(10);
  });
  it("取消後釋放容量且不能重新修改已取消訂單", async () => {
    await api.updateOrder("order-shampoo-1", input(10));
    const snapshot = await api.cancelOrder("order-shampoo-1");
    expect(snapshot.orders[0].status).toBe("cancelled");
    await expect(api.createOrder(input(10))).resolves.toBeDefined();
    await expect(api.updateOrder("order-shampoo-1", input(1))).rejects.toThrow("僅待確認");
    await expect(api.cancelOrder("order-shampoo-1")).rejects.toThrow("僅待確認");
  });
  it("不存在或已確認的訂單不可修改", async () => {
    await expect(api.updateOrder("missing", input(1))).rejects.toThrow("訂單不存在");
    data.orders[0].status = "confirmed";
    api = createMockApi({ delayMs: 0, now: () => clock, initialData: data });
    await expect(api.cancelOrder(data.orders[0].id)).rejects.toThrow("僅待確認");
  });
  it("多商品訂單有任一商品超量時整筆拒絕", async () => {
    await expect(
      api.createOrder({
        ...input(1),
        groupId: "group-snacks",
        items: [
          { productId: "product-crackers", quantity: 1 },
          { productId: "product-nuts", quantity: 100 },
        ],
      }),
    ).rejects.toThrow("超過剩餘數量");
    expect(await api.getGroups()).toEqual(data);
  });
  it("同時請求仍依最新資料驗證，不會超賣", async () => {
    const results = await Promise.allSettled([
      api.createOrder(input(8)),
      api.createOrder(input(8)),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect((await api.getGroups()).orders).toHaveLength(data.orders.length + 1);
  });
  it("可重現失敗只影響指定的下一次操作", async () => {
    api.failNext("createOrder");
    await api.getGroups();
    await expect(api.createOrder(input(1))).rejects.toThrow("模擬 API 請求失敗");
    expect(await api.getGroups()).toEqual(data);
    await expect(api.createOrder(input(1))).resolves.toBeDefined();
  });
});
