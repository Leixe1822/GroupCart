/**
 * 單筆訂單管理頁（/orders/[id]/manage）：發起人查看明細、統計、收款並截單。
 */

import OrderManagement from "@/components/orders/order-management";

export default async function ManagePage({ params }: PageProps<"/orders/[id]/manage">) {
  const { id } = await params;

  return <OrderManagement id={id} />;
}
