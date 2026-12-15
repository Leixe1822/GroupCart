import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  assertGroupOpen,
  createGroupSchema,
  createOrderSchema,
  groupSnapshotSchema,
  joinConditionSchema,
  orderItemSchema,
  pricingRuleSchema,
  productSchema,
  updateOrderSchema,
} from "@/lib/validation";
import { createMockData } from "@/mocks/groups";
import { createMockApi } from "@/services/mockApi";
import type { GroupSnapshot } from "@/types/group";

const now = new Date("2030-01-01T00:00:00Z");

let data: GroupSnapshot;
beforeEach(() => {
  data = createMockData(now);
});
afterEach(() => {
  vi.useRealTimers();
});

const orderInput = {
  groupId: "group-shampoo",
  memberId: "member-star",
  items: [{ productId: "product-shampoo", quantity: 1 }],
  condition: { type: "unconditional" } as const,
};

describe("初始資料驗證回歸", () => {
  it.each<[string, (snapshot: GroupSnapshot) => void]>([
    [
      "無效截止時間",
      (s) => {
        s.groups[0].deadline = "invalid";
      },
    ],
    [
      "負數既有認購量",
      (s) => {
        s.orders[0].items[0].quantity = -100;
      },
    ],
    [
      "重複團購識別碼",
      (s) => {
        s.groups.push(structuredClone(s.groups[0]));
      },
    ],
    [
      "重複團員識別碼",
      (s) => {
        s.members.push(structuredClone(s.members[0]));
      },
    ],
    [
      "重複訂單識別碼",
      (s) => {
        s.orders.push(structuredClone(s.orders[0]));
      },
    ],
    [
      "不存在的主揪",
      (s) => {
        s.groups[0].hostId = "missing";
      },
    ],
    [
      "不存在的訂單團員",
      (s) => {
        s.orders[0].memberId = "missing";
      },
    ],
    [
      "不存在的訂單團購",
      (s) => {
        s.orders[0].groupId = "missing";
      },
    ],
    [
      "不屬於團購的商品",
      (s) => {
        s.orders[0].items[0].productId = "product-serum";
      },
    ],
    [
      "超量的有效訂單",
      (s) => {
        s.orders[0].items[0].quantity = 11;
      },
    ],
  ])("初始化時拒絕%s", (_name, change) => {
    change(data);
    expect(() => createMockApi({ initialData: data, now: () => now })).toThrow();
  });
  it("合法的已截止、已結團及取消訂單仍可載入", async () => {
    data.groups[0].deadline = "2029-01-01T00:00:00Z";
    data.groups[0].status = "closed";
    data.orders[0].status = "cancelled";
    data.orders[0].items[0].quantity = 12;
    const api = createMockApi({ delayMs: 0, initialData: data, now: () => now });
    expect(await api.getGroups()).toEqual(data);
  });
  it("業務驗證直接拒絕無效截止時間與無效時鐘", () => {
    expect(() => assertGroupOpen({ ...data.groups[0], deadline: "invalid" }, now)).toThrow("時間");
    expect(() => assertGroupOpen(data.groups[0], new Date("invalid"))).toThrow("時間");
  });
});

describe("描述與中文錯誤回歸", () => {
  it("展示描述只描述產品情境，不儲存會過期的認購量或金額", async () => {
    const api = createMockApi({ delayMs: 0, now: () => now });
    const snapshot = await api.createOrder(orderInput);
    const expected = [
      "虛構情境：六入組洗髮精可共同拆分，每位團員只認購需要的單件數量。",
      "虛構情境：保養品依認購總數量提供階梯優惠，團員可設定最高可接受單價。",
      "虛構情境：零食團購提供滿額折扣與免運優惠。",
    ];
    expect(snapshot.groups.map((group) => group.description)).toEqual(expected);
  });
  it.each([
    ["商品", productSchema],
    ["參團條件", joinConditionSchema],
    ["優惠規則", pricingRuleSchema],
    ["團購", createGroupSchema],
    ["認購項目", orderItemSchema],
    ["修改訂單", updateOrderSchema],
    ["建立訂單", createOrderSchema],
    ["完整快照", groupSnapshotSchema],
  ] as const)("直接驗證%s的缺漏與錯誤類型時只回傳中文訊息", (_name, schema) => {
    for (const input of [undefined, null, {}, [], 123]) {
      const result = schema.safeParse(input);
      expect(result.success).toBe(false);
      if (!result.success) {
        for (const issue of result.error.issues) {
          expect(issue.message).toMatch(/[\u4e00-\u9fff]/u);
          expect(issue.message).not.toMatch(/Invalid|expected|received|Too small|Too big/);
        }
      }
    }
  });
  it("缺少商品清單時有明確中文錯誤", () => {
    const result = createGroupSchema.safeParse({ ...data.groups[0], products: undefined });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].message).toBe("商品清單必須是陣列");
  });
  it("巢狀價格級距格式錯誤也回傳中文", () => {
    for (const tiers of [undefined, [null], [{}]]) {
      const result = pricingRuleSchema.safeParse({
        type: "tiered_price",
        productId: "product-serum",
        tiers,
      });
      expect(result.success).toBe(false);
      if (!result.success)
        for (const issue of result.error.issues) expect(issue.message).toMatch(/[\u4e00-\u9fff]/u);
    }
  });
});

describe("邊界條件補強", () => {
  it("請求等待期間到達截止時間時拒絕寫入", async () => {
    vi.useFakeTimers();
    let clock = now;
    const api = createMockApi({ delayMs: 200, now: () => clock, initialData: data });
    const request = api.createOrder(orderInput);
    const rejection = expect(request).rejects.toThrow("已截止");
    clock = new Date(data.groups[0].deadline);
    await vi.advanceTimersByTimeAsync(200);
    await rejection;
    const snapshot = api.getGroups();
    await vi.advanceTimersByTimeAsync(200);
    expect(await snapshot).toEqual(data);
  });
  it("多商品訂單移除商品後會釋放原商品容量", async () => {
    const api = createMockApi({ delayMs: 0, now: () => now });
    await api.updateOrder("order-snacks-1", {
      items: [{ productId: "product-nuts", quantity: 2 }],
      condition: { type: "unconditional" },
    });
    const snapshot = await api.createOrder({
      ...orderInput,
      groupId: "group-snacks",
      items: [{ productId: "product-crackers", quantity: 20 }],
    });
    expect(snapshot.orders.at(-1)?.items[0].quantity).toBe(20);
  });
  it("更換認購商品時釋放原容量，並檢查新商品容量", async () => {
    const api = createMockApi({ delayMs: 0, now: () => now });
    await api.updateOrder("order-snacks-2", {
      items: [{ productId: "product-crackers", quantity: 17 }],
      condition: { type: "unconditional" },
    });
    await expect(
      api.createOrder({
        ...orderInput,
        groupId: "group-snacks",
        items: [{ productId: "product-nuts", quantity: 8 }],
      }),
    ).resolves.toBeDefined();
    await expect(
      api.createOrder({
        ...orderInput,
        groupId: "group-snacks",
        items: [{ productId: "product-crackers", quantity: 1 }],
      }),
    ).rejects.toThrow("超過剩餘數量");
  });
  it("已確認的訂單仍占用認購容量", async () => {
    data.orders[0].status = "confirmed";
    const api = createMockApi({ delayMs: 0, now: () => now, initialData: data });
    await expect(
      api.createOrder({ ...orderInput, items: [{ productId: "product-shampoo", quantity: 9 }] }),
    ).rejects.toThrow("超過剩餘數量");
  });
  it.each([
    [5, 5],
    [10, 5],
  ])("拒絕重複或未排序的價格級距：%s、%s", (a, b) => {
    expect(
      pricingRuleSchema.safeParse({
        type: "tiered_price",
        productId: "product-serum",
        tiers: [
          { minQuantity: a, unitPrice: 100 },
          { minQuantity: b, unitPrice: 90 },
        ],
      }).success,
    ).toBe(false);
  });
  it("拒絕重複優惠規則及超過門檻的折扣", () => {
    const rule = { type: "free_shipping", threshold: 100 };
    expect(
      createGroupSchema.safeParse({ ...data.groups[0], pricingRules: [rule, rule] }).success,
    ).toBe(false);
    expect(
      pricingRuleSchema.safeParse({ type: "amount_discount", threshold: 100, discountAmount: 101 })
        .success,
    ).toBe(false);
  });
  it("金額與認購數量接受安全整數上界，拒絕超界及零認購量", () => {
    const product = data.groups[0].products[0];
    expect(
      productSchema.safeParse({ ...product, singlePrice: Number.MAX_SAFE_INTEGER }).success,
    ).toBe(true);
    expect(
      productSchema.safeParse({ ...product, singlePrice: Number.MAX_SAFE_INTEGER + 1 }).success,
    ).toBe(false);
    expect(
      orderItemSchema.safeParse({ productId: product.id, quantity: Number.MAX_SAFE_INTEGER })
        .success,
    ).toBe(true);
    for (const quantity of [0, Number.MAX_SAFE_INTEGER + 1])
      expect(orderItemSchema.safeParse({ productId: product.id, quantity }).success).toBe(false);
  });
});

it("建立團購時若目前時間無效，應拒絕寫入並保留資料", async () => {
  let currentTime = now;
  const api = createMockApi({ delayMs: 0, now: () => currentTime, initialData: data });
  const previousSnapshot = await api.getGroups();
  currentTime = new Date("invalid");

  await expect(api.createGroup(data.groups[0])).rejects.toThrow("時間無效");
  expect(await api.getGroups()).toEqual(previousSnapshot);
});
