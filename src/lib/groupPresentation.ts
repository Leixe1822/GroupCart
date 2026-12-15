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
      percentage: capacity > 0 ? Math.min(100, subscribedQuantity / capacity * 100) : 0,
    };
  });
}

export function isGroupAcceptingOrders(group: Group, now: Date): boolean {
  return group.status === "open" && !isDeadlineReached(group.deadline, now);
}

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
