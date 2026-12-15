/**
 * 團購結算頁（/groups/[id]/settlement）：顯示每位團員應付金額的試算。
 */

import GroupSettlement from "@/components/groups/group-settlement";

export default async function GroupSettlementPage({
  params,
}: PageProps<"/groups/[id]/settlement">) {
  const { id } = await params;

  return <GroupSettlement id={id} />;
}
