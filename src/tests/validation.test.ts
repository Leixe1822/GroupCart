import { beforeEach, describe, expect, it } from "vitest";
import {
  createGroupSchema,
  createOrderSchema,
  parseInput,
  productSchema,
  updateOrderSchema,
} from "@/lib/validation";
import { createMockData } from "@/mocks/groups";

const now = new Date("2030-01-01T00:00:00.000Z");

let data = createMockData(now);
beforeEach(() => {
  data = createMockData(now);
});

describe("輸入格式驗證", () => {
  it("所有展示團購與訂單皆為合法資料", () => {
    for (const group of data.groups) expect(createGroupSchema.safeParse(group).success).toBe(true);
    for (const order of data.orders) expect(createOrderSchema.safeParse(order).success).toBe(true);
  });
  it.each([
    ["空白商品名稱", { name: "   " }],
    ["負數金額", { singlePrice: -1 }],
    ["小數金額", { bundlePrice: 1.5 }],
    ["零件組合", { unitsPerBundle: 0 }],
    ["非整數組數", { maxBundles: 1.5 }],
    ["超出安全範圍的容量", { unitsPerBundle: Number.MAX_SAFE_INTEGER, maxBundles: 2 }],
  ])("拒絕%s", (_name, changes) => {
    expect(productSchema.safeParse({ ...data.groups[0].products[0], ...changes }).success).toBe(
      false,
    );
  });
  it.each([
    ["空白團購名稱", { name: " " }],
    ["無時區截止時間", { deadline: "2030-01-08T00:00:00" }],
    ["不存在的日期", { deadline: "2030-02-30T00:00:00Z" }],
  ])("拒絕%s", (_name, changes) => {
    expect(createGroupSchema.safeParse({ ...data.groups[0], ...changes }).success).toBe(false);
  });
  it("拒絕非整數認購數量", () => {
    expect(
      createOrderSchema.safeParse({
        ...data.orders[0],
        items: [{ productId: "product-shampoo", quantity: 1.5 }],
      }).success,
    ).toBe(false);
  });
  it("拒絕重複商品項目", () => {
    const order = data.orders[0];
    expect(
      createOrderSchema.safeParse({ ...order, items: [...order.items, ...order.items] }).success,
    ).toBe(false);
  });
  it("價格條件必須指定訂單內商品且金額合法", () => {
    expect(
      updateOrderSchema.safeParse({
        ...data.orders[0],
        condition: { type: "max_unit_price", productId: "missing", maxUnitPrice: 100 },
      }).success,
    ).toBe(false);
    expect(
      updateOrderSchema.safeParse({
        ...data.orders[0],
        condition: { type: "max_unit_price", productId: "product-shampoo", maxUnitPrice: -1 },
      }).success,
    ).toBe(false);
  });
  it("拒絕重複商品識別碼及錯誤優惠商品", () => {
    const group = data.groups[0];
    expect(
      createGroupSchema.safeParse({ ...group, products: [...group.products, ...group.products] })
        .success,
    ).toBe(false);
    expect(
      createGroupSchema.safeParse({
        ...group,
        pricingRules: [
          { type: "tiered_price", productId: "missing", tiers: [{ minQuantity: 1, unitPrice: 1 }] },
        ],
      }).success,
    ).toBe(false);
  });
  it("未知格式與條件類型也提供繁體中文錯誤", () => {
    expect(() => parseInput(createOrderSchema, null)).toThrow("輸入資料格式不正確");
    expect(() =>
      parseInput(createOrderSchema, { ...data.orders[0], condition: { type: "unknown" } }),
    ).toThrow("參團條件類型無效");
  });
});
