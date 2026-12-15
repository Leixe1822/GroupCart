/**
 * 點餐頁（/orders/[id]）：參與者選擇品項、客製化並送出訂購。
 */

import OrderDetail from "@/components/orders/order-detail";

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;

  return <OrderDetail id={id} />;
}
