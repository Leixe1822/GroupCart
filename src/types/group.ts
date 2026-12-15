/** 所有金額皆為新臺幣分，日期皆為含時區的 ISO 8601 字串。 */
export type GroupStatus = "open" | "closed" | "completed" | "cancelled";

export type OrderStatus = "pending" | "confirmed" | "cancelled";

export interface Product {
  id: string;
  name: string;
  singlePrice: number;
  bundlePrice: number;
  /** 一組包含的單件數量。 */
  unitsPerBundle: number;
  maxBundles: number;
}

export interface Member {
  id: string;
  nickname: string;
}

export type JoinCondition =
  | { type: "unconditional" }
  /** 僅適用指定商品的折扣前單件價格，不含運費；必須是訂單中的商品。 */
  | { type: "max_unit_price"; productId: string; maxUnitPrice: number };

export type PricingRule =
  | {
      type: "tiered_price";
      productId: string;
      /** 門檻以該商品的有效認購單件總數計算，依數量遞增。 */
      tiers: { minQuantity: number; unitPrice: number }[];
    }
  | { type: "amount_discount"; threshold: number; discountAmount: number }
  | { type: "free_shipping"; threshold: number };

/** 運費依商品金額比例或有消費的人數平均分攤。 */
export type ShippingAllocation = "ratio" | "equal";

export interface Group {
  id: string;
  name: string;
  description: string;
  hostId: string;
  deadline: string;
  status: GroupStatus;
  products: Product[];
  /** 滿額折扣與免運皆以商品折扣前總額判定，運費不計入門檻。 */
  pricingRules: PricingRule[];
  shippingFee: number;
  /** 省略時依商品金額比例分攤，與既有資料相容。 */
  shippingAllocation?: ShippingAllocation;
  /** 商品照片（data URL），最多 5 張，第一張當封面；省略代表沒有照片。 */
  images?: string[];
}

export interface OrderItem {
  productId: string;
  /** 單件認購數量，而非商品組數。 */
  quantity: number;
}

export interface Order {
  id: string;
  groupId: string;
  memberId: string;
  items: OrderItem[];
  condition: JoinCondition;
  status: OrderStatus;
}

/** 結算快照獨立保存當時結果；總應付金額由商品金額減折扣加運費推導。 */
export interface Settlement {
  groupId: string;
  settledAt: string;
  outcome: "completed" | "cancelled";
  productAmount: number;
  discountAmount: number;
  shippingFee: number;
  memberPayments: { memberId: string; amountDue: number }[];
}

export type CreateGroupInput = Omit<Group, "id" | "status">;

export type CreateOrderInput = Omit<Order, "id" | "status">;

export type UpdateOrderInput = Pick<Order, "items" | "condition">;

/** API 回傳同一時間點的資料，避免列表與訂單來自不同版本。 */
export interface GroupSnapshot {
  groups: Group[];
  members: Member[];
  orders: Order[];
}
