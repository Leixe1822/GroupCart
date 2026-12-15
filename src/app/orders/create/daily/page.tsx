import CreateOrderForm from "@/components/orders/create-order-form";
export default async function CreateOrderPage({ searchParams }: PageProps<"/orders/create/daily">) {
  const { category } = await searchParams;
  const initialCategory = category === "drink" || category === "lunch" || category === "tea" ? category : "other";
  return <CreateOrderForm initialCategory={initialCategory} />;
}
