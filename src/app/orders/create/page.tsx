import OrderModeSelector from "@/components/orders/order-mode-selector";
export default async function CreateOrderPage({ searchParams }: PageProps<"/orders/create">) {
  const { category } = await searchParams;
  const initialCategory = category === "drink" || category === "lunch" || category === "tea" ? category : "other";
  return <OrderModeSelector category={initialCategory} />;
}
