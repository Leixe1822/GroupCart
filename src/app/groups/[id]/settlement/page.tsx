import GroupSettlement from "@/components/groups/group-settlement";

export default async function GroupSettlementPage({ params }: PageProps<"/groups/[id]/settlement">) {
  const { id } = await params;
  return <GroupSettlement id={id} />;
}
