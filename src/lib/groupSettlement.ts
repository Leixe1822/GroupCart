/**
 * 團購的金額分攤與結算：最大餘數法、組合商品拆分、滿額折扣、運費分攤與條件式參團。
 */

import type { Group, Order, Product, ShippingAllocation } from "@/types/group";
import { safeAmount } from "./dailyOrderValidation";

const CENTS_PER_DOLLAR = 100;

/** 優惠規則：免運門檻、運費、滿額折扣與運費分攤方式。 */
export interface DiscountRules {
  /** null 代表未設定，不會免運。 */
  freeShippingThreshold: number | null;
  shippingFee: number;
  /** null 代表未設定滿額折扣。 */
  discountThreshold: number | null;
  discountAmount: number;
  shippingAllocation: ShippingAllocation;
}

/** 單一團員的應付明細。 */
export interface MemberPayment {
  memberId: string;
  productAmount: number;
  discount: number;
  shipping: number;
  amountDue: number;
}

/** 整團的金額彙總與每人明細。 */
export interface PaymentSummary {
  productAmount: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  amountToFreeShipping: number;
  payments: MemberPayment[];
}

/**
 * 以最大餘數法分攤，保證各人加總等於總額。
 * 金額都是整元時以元為單位，避免產生無法付現的角分；中間值使用 BigInt 避免超出安全整數。
 */
export function allocateAmount(total: number, weights: number[]): number[] {
  const totalWeight = weights.reduce((sum, weight) => safeAmount(sum + safeAmount(weight)), 0);
  if (safeAmount(total) === 0 || totalWeight === 0) return weights.map(() => 0);
  const unit = [total, ...weights].every((value) => value % CENTS_PER_DOLLAR === 0)
    ? CENTS_PER_DOLLAR
    : 1;
  const units = BigInt(total / unit);
  const divisor = BigInt(totalWeight);
  const shares = weights.map((weight) => Number((units * BigInt(weight)) / divisor));
  const remaining = Number(units) - shares.reduce((sum, share) => sum + share, 0);
  const byRemainder = weights
    .map((weight, index) => ({ index, remainder: Number((units * BigInt(weight)) % divisor) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byRemainder.slice(0, remaining)) shares[index]++;

  return shares.map((share) => share * unit);
}

/** 拆分整組商品：依各人件數分攤已認購部分的金額，整組認購完畢時加總等於整組售價。 */
export function allocateBundle(
  bundlePrice: number,
  unitsPerBundle: number,
  quantities: number[],
): number[] {
  const claimed = quantities.reduce((sum, quantity) => sum + quantity, 0);
  const claimedAmount = safeAmount(Math.round((bundlePrice * claimed) / unitsPerBundle));

  return allocateAmount(
    claimedAmount,
    quantities.map((quantity) => quantity * CENTS_PER_DOLLAR),
  );
}

/** 門檻皆以折扣前商品總額判定。沒有消費的團員不分攤折扣與運費。 */
export function calculatePayments(
  members: { memberId: string; productAmount: number }[],
  rules: DiscountRules,
): PaymentSummary {
  const amounts = members.map((member) => member.productAmount);
  const productAmount = amounts.reduce((sum, amount) => safeAmount(sum + safeAmount(amount)), 0);
  const { freeShippingThreshold, discountThreshold } = rules;
  const hasFreeShipping = freeShippingThreshold !== null && productAmount >= freeShippingThreshold;
  const shippingFee = productAmount === 0 || hasFreeShipping ? 0 : safeAmount(rules.shippingFee);
  const hasDiscount = discountThreshold !== null && productAmount >= discountThreshold;
  const discountAmount = hasDiscount
    ? Math.min(productAmount, safeAmount(rules.discountAmount))
    : 0;
  const discounts = allocateAmount(discountAmount, amounts);
  // 平均分攤仍以整元為單位，因此權重使用一元而非 1。
  const shippingWeights =
    rules.shippingAllocation === "ratio"
      ? amounts
      : amounts.map((amount) => (amount > 0 ? CENTS_PER_DOLLAR : 0));
  const shippingShares = allocateAmount(shippingFee, shippingWeights);

  return {
    productAmount,
    discountAmount,
    shippingFee,
    totalAmount: safeAmount(productAmount - discountAmount + shippingFee),
    amountToFreeShipping:
      freeShippingThreshold === null ? 0 : Math.max(0, freeShippingThreshold - productAmount),
    payments: members.map(({ memberId }, index) => ({
      memberId,
      productAmount: amounts[index],
      discount: discounts[index],
      shipping: shippingShares[index],
      amountDue: safeAmount(amounts[index] - discounts[index] + shippingShares[index]),
    })),
  };
}

export interface ProductSettlement {
  product: Product;
  quantity: number;
  /** 可能有小數分；實際金額以商品總額分攤為準。 */
  unitPrice: number;
  /** 湊滿目前這一組還缺的件數；0 代表剛好成組。 */
  missingUnits: number;
}

export interface GroupSettlementPreview extends PaymentSummary {
  products: ProductSettlement[];
  /** 因最高可接受單價條件未成立而不列入的訂單。 */
  excludedOrderIds: string[];
}

/** 依目前認購數量找出適用的階梯價；沒有階梯價時用整組價格換算單價。 */
function getUnitPrice(group: Group, product: Product, quantity: number): number {
  const rule = group.pricingRules.find(
    (rule) => rule.type === "tiered_price" && rule.productId === product.id,
  );
  const tier =
    rule?.type === "tiered_price"
      ? rule.tiers.findLast((tier) => quantity >= tier.minQuantity)
      : undefined;

  return tier?.unitPrice ?? product.bundlePrice / product.unitsPerBundle;
}

/** 統計每個商品被認購的總件數。 */
function getQuantities(group: Group, orders: Order[]): Map<string, number> {
  const quantities = new Map(group.products.map((product) => [product.id, 0]));
  for (const item of orders.flatMap((order) => order.items)) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  return quantities;
}

/**
 * 排除條件未成立的訂單後重新計價，直到結果穩定。
 * 數量減少只會讓單價持平或上升，所以每輪只會再排除訂單，不會來回震盪。
 */
function selectEffectiveOrders(group: Group, orders: Order[]): Order[] {
  let effective = orders;
  while (true) {
    const quantities = getQuantities(group, effective);
    const next = effective.filter(({ condition }) => {
      if (condition.type === "unconditional") return true;
      const product = group.products.find((product) => product.id === condition.productId);

      return (
        product !== undefined &&
        getUnitPrice(group, product, quantities.get(product.id) ?? 0) <= condition.maxUnitPrice
      );
    });
    if (next.length === effective.length) return effective;
    effective = next;
  }
}

/** 團購結算試算。拆分商品以整組單價計算，未成組的件數另外提示，不假設會以原價補足。 */
export function previewGroupSettlement(group: Group, allOrders: Order[]): GroupSettlementPreview {
  const orders = allOrders.filter(
    (order) => order.groupId === group.id && order.status !== "cancelled",
  );
  const effectiveOrders = selectEffectiveOrders(group, orders);
  const quantities = getQuantities(group, effectiveOrders);
  const memberIds = [...new Set(effectiveOrders.map((order) => order.memberId))];
  const amountByMember = new Map(memberIds.map((id) => [id, 0]));
  const products = group.products.map((product) => {
    const quantity = quantities.get(product.id) ?? 0;
    const unitPrice = getUnitPrice(group, product, quantity);
    const memberQuantities = memberIds.map((memberId) =>
      effectiveOrders
        .filter((order) => order.memberId === memberId)
        .flatMap((order) => order.items)
        .filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0),
    );
    // 先取得商品總額再依件數分攤，避免逐人四捨五入後加總不符。
    const weights = Number.isInteger(unitPrice)
      ? memberQuantities.map((count) => safeAmount(count * unitPrice))
      : memberQuantities.map((count) => count * CENTS_PER_DOLLAR);
    const shares = allocateAmount(safeAmount(Math.round(unitPrice * quantity)), weights);
    memberIds.forEach((id, index) =>
      amountByMember.set(id, safeAmount((amountByMember.get(id) ?? 0) + shares[index])),
    );
    const remainder = quantity % product.unitsPerBundle;

    return {
      product,
      quantity,
      unitPrice,
      missingUnits: remainder === 0 ? 0 : product.unitsPerBundle - remainder,
    };
  });

  // 把團購的優惠規則轉成分攤計算需要的格式
  const discountRule = group.pricingRules.find((rule) => rule.type === "amount_discount");
  const shippingRule = group.pricingRules.find((rule) => rule.type === "free_shipping");
  const summary = calculatePayments(
    memberIds.map((memberId) => ({ memberId, productAmount: amountByMember.get(memberId) ?? 0 })),
    {
      freeShippingThreshold: shippingRule?.type === "free_shipping" ? shippingRule.threshold : null,
      shippingFee: group.shippingFee,
      discountThreshold: discountRule?.type === "amount_discount" ? discountRule.threshold : null,
      discountAmount: discountRule?.type === "amount_discount" ? discountRule.discountAmount : 0,
      shippingAllocation: group.shippingAllocation ?? "ratio",
    },
  );
  const effectiveIds = new Set(effectiveOrders.map((order) => order.id));

  return {
    ...summary,
    products,
    excludedOrderIds: orders
      .filter((order) => !effectiveIds.has(order.id))
      .map((order) => order.id),
  };
}
