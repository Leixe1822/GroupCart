import GroupDetail from "@/components/groups/group-detail";
export default async function GroupDetailPage({ params }: PageProps<"/groups/[id]">) {
  const { id } = await params;
  return <GroupDetail id={id} />;
}
