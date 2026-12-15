/**
 * 團購畫面用的計算與格式化：認購進度、狀態文字、截止時間。
 */

import { isDeadlineReached } from "@/lib/orderValidation";
import type { Group, Order, Product } from "@/types/group";

export interface ProductProgress {
  product: Product;
  subscribedQuantity: number;
  capacity: number;
  percentage: number;
}

/** 逐項商品統計占用容量的單件數量，不推算成團、條件成立或優惠。 */
export function getProductProgress(group: Group, orders: Order[]): ProductProgress[] {
  const subscribedByProduct = new Map<string, number>();
  for (const order of orders) {
    if (order.groupId !== group.id || order.status === "cancelled") continue;
    for (const item of order.items) {
      const previousQuantity = subscribedByProduct.get(item.productId) ?? 0;
      subscribedByProduct.set(item.productId, previousQuantity + item.quantity);
    }
  }

  return group.products.map((product) => {
    const capacity = product.unitsPerBundle * product.maxBundles;
    const subscribedQuantity = subscribedByProduct.get(product.id) ?? 0;

    return {
      product,
      subscribedQuantity,
      capacity,
      percentage: capacity > 0 ? Math.min(100, (subscribedQuantity / capacity) * 100) : 0,
    };
  });
}

/** 團購是否還能認購：狀態為開放且尚未截止。 */
export function isGroupAcceptingOrders(group: Group, now: Date): boolean {
  return group.status === "open" && !isDeadlineReached(group.deadline, now);
}

/** 團購狀態的中文文字；開放中但已過截止時間時顯示「已截止」。 */
export function getGroupStatusLabel(group: Group, now: Date): string {
  const labels = {
    open: "開放認購",
    closed: "已結團",
    completed: "已完成",
    cancelled: "已取消",
  };
  if (group.status === "open" && isDeadlineReached(group.deadline, now)) return "已截止";

  return labels[group.status];
}

// 固定用台北時區顯示，避免不同裝置時區顯示不一樣
const deadlineFormatter = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatGroupDeadline(deadline: string): string {
  return deadlineFormatter.format(new Date(deadline));
}
