import OrderDetail from "@/components/orders/order-detail";
export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  return <OrderDetail id={id} />;
}
