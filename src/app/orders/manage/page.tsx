/**
 * 訂單管理入口（/orders/manage）：列出自己發起的訂單供選擇。
 */

import HostedOrders from "@/components/orders/hosted-orders";

export default function ManageOrdersPage() {
  return <HostedOrders />;
}
