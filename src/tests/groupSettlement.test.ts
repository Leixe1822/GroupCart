import { describe, expect, test } from "vitest";
import {
  allocateAmount,
  calculatePayments,
  previewGroupSettlement,
  type DiscountRules,
} from "@/lib/groupSettlement";
import { createMockData } from "@/mocks/groups";

const rules: DiscountRules = {
  freeShippingThreshold: 100000,
  shippingFee: 8000,
  discountThreshold: 150000,
  discountAmount: 15000,
  shippingAllocation: "ratio",
};

const members = [35000, 28000, 22000].map((productAmount, index) => ({
  memberId: `m${index}`,
  productAmount,
}));

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe("金額分攤", () => {
  test("整元分攤且總和不差一元", () => {
    expect(allocateAmount(8000, [35000, 28000, 22000])).toEqual([3300, 2600, 2100]);
    expect(allocateAmount(10000, [100, 100, 100])).toEqual([3400, 3300, 3300]);
    expect(sum(allocateAmount(1001, [1, 1, 1]))).toBe(1001);
  });
  test("零總額或零權重不分攤，大金額不失準", () => {
    expect(allocateAmount(0, [1, 2])).toEqual([0, 0]);
    expect(allocateAmount(100, [0, 0])).toEqual([0, 0]);
    expect(
      sum(allocateAmount(900_000_000_000_000, [400_000_000_000_000, 500_000_000_000_100])),
    ).toBe(900_000_000_000_000);
    expect(() => allocateAmount(-1, [1])).toThrow("金額");
  });
});

describe("免運與滿額折扣", () => {
  test("未達門檻時依消費比例分攤運費，與定稿試算範例一致", () => {
    const result = calculatePayments(members, rules);
    expect(result).toMatchObject({
      productAmount: 85000,
      discountAmount: 0,
      shippingFee: 8000,
      totalAmount: 93000,
      amountToFreeShipping: 15000,
    });
    expect(result.payments.map((payment) => payment.amountDue)).toEqual([38300, 30600, 24100]);
  });
  test("剛好達到門檻即免運並折扣，應付加總等於總額", () => {
    const result = calculatePayments(
      [
        { memberId: "a", productAmount: 100000 },
        { memberId: "b", productAmount: 50000 },
      ],
      rules,
    );
    expect(result).toMatchObject({ shippingFee: 0, discountAmount: 15000, totalAmount: 135000 });
    expect(sum(result.payments.map((payment) => payment.amountDue))).toBe(135000);
  });
  test("平均分攤只計有消費的團員，折扣不超過商品總額", () => {
    const equal = calculatePayments([...members, { memberId: "none", productAmount: 0 }], {
      ...rules,
      shippingAllocation: "equal",
    });
    expect(equal.payments.map((payment) => payment.shipping)).toEqual([2700, 2700, 2600, 0]);
    const capped = calculatePayments([{ memberId: "a", productAmount: 5000 }], {
      ...rules,
      freeShippingThreshold: null,
      shippingFee: 0,
      discountThreshold: 0,
      discountAmount: 99900,
    });
    expect(capped.totalAmount).toBe(0);
  });
  test("沒有任何消費時不收運費", () => {
    expect(calculatePayments([{ memberId: "a", productAmount: 0 }], rules).totalAmount).toBe(0);
  });
});

describe("團購結算試算", () => {
  const data = createMockData(new Date("2030-01-01T00:00:00Z"));
  const getGroup = (id: string) => {
    const group = data.groups.find((group) => group.id === id);
    if (!group) throw new Error("缺少團購");

    return group;
  };
  test("組合商品以整組單價拆分並提示未成組件數", () => {
    const result = previewGroupSettlement(getGroup("group-shampoo"), data.orders);
    expect(result.products[0]).toMatchObject({ quantity: 4, unitPrice: 15000, missingUnits: 2 });
    expect(result).toMatchObject({ productAmount: 60000, shippingFee: 6000, totalAmount: 66000 });
    expect(result.payments.map((payment) => payment.amountDue)).toEqual([33000, 33000]);
  });
  test("最高單價條件未成立時排除該訂單，並以剩餘數量重新判定級距", () => {
    const result = previewGroupSettlement(getGroup("group-skincare"), data.orders);
    expect(result.excludedOrderIds).toEqual(["order-serum-1"]);
    expect(result.products[0]).toMatchObject({ quantity: 4, unitPrice: 50000 });
    const reached = data.orders.map((order) =>
      order.id === "order-serum-2"
        ? { ...order, items: [{ productId: "product-serum", quantity: 5 }] }
        : order,
    );
    const success = previewGroupSettlement(getGroup("group-skincare"), reached);
    expect(success.excludedOrderIds).toEqual([]);
    expect(success.products[0].unitPrice).toBe(40000);
  });
  test("除不盡的整組單價仍保持加總正確，取消訂單不列入", () => {
    const group = {
      ...getGroup("group-shampoo"),
      shippingFee: 0,
      products: [
        { ...getGroup("group-shampoo").products[0], bundlePrice: 100000, unitsPerBundle: 3 },
      ],
    };
    const base = data.orders[0];
    const orders = ["a", "b", "c"].map((memberId) => ({
      ...base,
      id: memberId,
      memberId,
      items: [{ productId: "product-shampoo", quantity: 1 }],
    }));
    const result = previewGroupSettlement(group, [
      ...orders,
      { ...orders[0], id: "cancelled", status: "cancelled" as const },
    ]);
    expect(result.payments.map((payment) => payment.amountDue)).toEqual([33400, 33300, 33300]);
    expect(previewGroupSettlement(group, []).totalAmount).toBe(0);
  });
});
