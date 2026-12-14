import PagePlaceholder from "@/components/page-placeholder";

export default async function GroupSettlementPage({
  params,
}: PageProps<"/groups/[id]/settlement">) {
  const { id } = await params;

  return (
    <PagePlaceholder
      title="團購結算頁"
      description={`團購編號：${id}。結算內容將於後續階段建立。`}
    />
  );
}
