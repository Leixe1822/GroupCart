/**
 * 建立日常訂單（/orders/create/daily）：網址可帶 ?category= 預先選好分類。
 */

import CreateOrderForm from "@/components/orders/create-order-form";

export default async function CreateOrderPage({ searchParams }: PageProps<"/orders/create/daily">) {
  const { category } = await searchParams;

  // 只接受已知分類，其他網址參數一律視為「其他」，避免不合法的值進入表單
  const initialCategory =
    category === "drink" || category === "lunch" || category === "tea" ? category : "other";

  return <CreateOrderForm initialCategory={initialCategory} />;
}
