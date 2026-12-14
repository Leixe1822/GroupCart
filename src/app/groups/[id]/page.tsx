import PagePlaceholder from "@/components/page-placeholder";

export default async function GroupDetailPage({
  params,
}: PageProps<"/groups/[id]">) {
  const { id } = await params;

  return (
    <PagePlaceholder
      title="團購詳細頁"
      description={`團購編號：${id}。詳細資訊將於後續階段建立。`}
    />
  );
}
