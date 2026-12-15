import OrderManagement from "@/components/orders/order-management";
export default async function ManagePage({ params }: PageProps<"/orders/[id]/manage">) {
  const { id } = await params;
  return <OrderManagement id={id} />;
}
