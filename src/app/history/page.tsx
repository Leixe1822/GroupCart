/**
 * 歷史紀錄頁（/history）：已截止、已完成與已取消的訂單。
 */

import OrderList from "@/components/orders/order-list";

export default function HistoryPage() {
  return <OrderList isHistory />;
}
