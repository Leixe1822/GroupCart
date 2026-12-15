/**
 * 團購的業務規則驗證：是否截止、是否開放、認購數量是否超過剩餘容量。
 */

import type { Group, Order, UpdateOrderInput } from "@/types/group";

/** 無效時間必須先拒絕，否則 NaN 比較會讓截止檢查失效。 */
export function isDeadlineReached(deadline: string, currentTime: Date): boolean {
  const deadlineTimestamp = Date.parse(deadline);
  const currentTimestamp = currentTime.getTime();
  const hasValidTimestamps =
    Number.isFinite(deadlineTimestamp) && Number.isFinite(currentTimestamp);

  if (!hasValidTimestamps) {
    throw new Error("團購截止時間或目前時間無效");
  }

  return deadlineTimestamp <= currentTimestamp;
}

/** 確認團購存在、狀態為開放且尚未截止；不符合就丟出錯誤。 */
export function assertGroupOpen(
  group: Group | undefined,
  currentTime: Date,
): asserts group is Group {
  if (!group) {
    throw new Error("團購不存在");
  }
  if (group.status !== "open") {
    throw new Error("團購已結團、完成或取消，無法變更訂單");
  }
  if (isDeadlineReached(group.deadline, currentTime)) {
    throw new Error("團購已截止，無法變更訂單");
  }
}

/** 計算某商品已被認購的件數；取消的訂單與 excludedOrderId（修改中的訂單本身）不計入。 */
function getSubscribedQuantity(
  orders: Order[],
  groupId: string,
  productId: string,
  excludedOrderId?: string,
): number {
  let subscribedQuantity = 0;

  for (const order of orders) {
    const shouldSkipOrder =
      order.groupId !== groupId || order.id === excludedOrderId || order.status === "cancelled";
    if (shouldSkipOrder) continue;

    for (const item of order.items) {
      if (item.productId === productId) {
        subscribedQuantity += item.quantity;
      }
    }
  }

  return subscribedQuantity;
}

/** 使用 API 最新資料；修改時排除原訂單，待確認訂單仍保留容量。 */
export function validateOrderBusiness(
  group: Group | undefined,
  orders: Order[],
  input: UpdateOrderInput,
  currentTime: Date,
  excludedOrderId?: string,
): asserts group is Group {
  assertGroupOpen(group, currentTime);

  for (const item of input.items) {
    const product = group.products.find((product) => product.id === item.productId);
    if (!product) {
      throw new Error("認購商品不存在於此團購");
    }

    const totalCapacity = product.unitsPerBundle * product.maxBundles;
    const subscribedQuantity = getSubscribedQuantity(orders, group.id, product.id, excludedOrderId);
    const remainingQuantity = totalCapacity - subscribedQuantity;
    if (item.quantity > remainingQuantity) {
      throw new Error("認購數量超過剩餘數量");
    }
  }
}
