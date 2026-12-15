import type { GroupSnapshot } from "@/types/group";

export const DEFAULT_MEMBER_ID = "member-sprout";

const GROUP_DURATION_DAYS = 7;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/** 每次產生獨立資料；截止時間相對於注入的時鐘，避免展示資料隨日期失效。 */
export function createMockData(now = new Date()): GroupSnapshot {
  const deadline = new Date(
    now.getTime() + GROUP_DURATION_DAYS * MILLISECONDS_PER_DAY,
  ).toISOString();

  return {
    members: [
      {
        id: DEFAULT_MEMBER_ID,
        nickname: "虛構小芽",
      },
      {
        id: "member-cloud",
        nickname: "虛構小雲",
      },
      {
        id: "member-star",
        nickname: "虛構小星",
      },
    ],
    groups: [
      {
        id: "group-shampoo",
        name: "六入洗髮精共享團",
        description: "虛構情境：六入組洗髮精可共同拆分，每位團員只認購需要的單件數量。",
        hostId: DEFAULT_MEMBER_ID,
        deadline,
        status: "open",
        shippingFee: 6000,
        products: [
          {
            id: "product-shampoo",
            name: "虛構清新洗髮精",
            singlePrice: 18000,
            bundlePrice: 90000,
            unitsPerBundle: 6,
            maxBundles: 2,
          },
        ],
        // 組合優惠直接由商品組合價格表示，不重複存成優惠規則。
        pricingRules: [],
      },
      {
        id: "group-skincare",
        name: "保養品階梯優惠團",
        description: "虛構情境：保養品依認購總數量提供階梯優惠，團員可設定最高可接受單價。",
        hostId: "member-cloud",
        deadline,
        status: "open",
        shippingFee: 6000,
        products: [
          {
            id: "product-serum",
            name: "虛構保濕精華",
            singlePrice: 50000,
            bundlePrice: 50000,
            unitsPerBundle: 1,
            maxBundles: 12,
          },
        ],
        pricingRules: [
          {
            type: "tiered_price",
            productId: "product-serum",
            tiers: [
              {
                minQuantity: 5,
                unitPrice: 45000,
              },
              {
                minQuantity: 10,
                unitPrice: 40000,
              },
            ],
          },
        ],
      },
      {
        id: "group-snacks",
        name: "零食滿額免運團",
        description: "虛構情境：零食團購提供滿額折扣與免運優惠。",
        hostId: "member-star",
        deadline,
        status: "open",
        shippingFee: 8000,
        products: [
          {
            id: "product-crackers",
            name: "虛構米餅",
            singlePrice: 10000,
            bundlePrice: 10000,
            unitsPerBundle: 1,
            maxBundles: 20,
          },
          {
            id: "product-nuts",
            name: "虛構堅果包",
            singlePrice: 20000,
            bundlePrice: 20000,
            unitsPerBundle: 1,
            maxBundles: 10,
          },
        ],
        pricingRules: [
          {
            type: "amount_discount",
            threshold: 100000,
            discountAmount: 10000,
          },
          {
            type: "free_shipping",
            threshold: 120000,
          },
        ],
      },
    ],
    orders: [
      {
        id: "order-shampoo-1",
        groupId: "group-shampoo",
        memberId: DEFAULT_MEMBER_ID,
        items: [
          {
            productId: "product-shampoo",
            quantity: 2,
          },
        ],
        condition: { type: "unconditional" },
        status: "pending",
      },
      {
        id: "order-shampoo-2",
        groupId: "group-shampoo",
        memberId: "member-cloud",
        items: [
          {
            productId: "product-shampoo",
            quantity: 2,
          },
        ],
        condition: { type: "unconditional" },
        status: "pending",
      },
      {
        id: "order-serum-1",
        groupId: "group-skincare",
        memberId: "member-cloud",
        items: [
          {
            productId: "product-serum",
            quantity: 5,
          },
        ],
        condition: {
          type: "max_unit_price",
          productId: "product-serum",
          maxUnitPrice: 40000,
        },
        status: "pending",
      },
      {
        id: "order-serum-2",
        groupId: "group-skincare",
        memberId: "member-star",
        items: [
          {
            productId: "product-serum",
            quantity: 4,
          },
        ],
        condition: { type: "unconditional" },
        status: "pending",
      },
      {
        id: "order-snacks-1",
        groupId: "group-snacks",
        memberId: DEFAULT_MEMBER_ID,
        items: [
          {
            productId: "product-crackers",
            quantity: 3,
          },
          {
            productId: "product-nuts",
            quantity: 2,
          },
        ],
        condition: { type: "unconditional" },
        status: "pending",
      },
      {
        id: "order-snacks-2",
        groupId: "group-snacks",
        memberId: "member-star",
        items: [
          {
            productId: "product-nuts",
            quantity: 1,
          },
        ],
        condition: { type: "unconditional" },
        status: "pending",
      },
    ],
  };
}
