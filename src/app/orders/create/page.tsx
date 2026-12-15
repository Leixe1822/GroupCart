/**
 * 建立訂單第一步（/orders/create）：選擇「日常集體訂購」或「團購拼單」。
 */

import OrderModeSelector from "@/components/orders/order-mode-selector";

export default async function CreateOrderPage({ searchParams }: PageProps<"/orders/create">) {
  const { category } = await searchParams;

  // 只接受已知分類，其他網址參數一律視為「其他」，避免不合法的值進入表單
  const initialCategory =
    category === "drink" || category === "lunch" || category === "tea" ? category : "other";

  return <OrderModeSelector category={initialCategory} />;
}
