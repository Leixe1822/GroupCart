/**
 * 團購詳細頁（/groups/[id]）：從網址取得團購代碼後交給 GroupDetail 顯示。
 */

import GroupDetail from "@/components/groups/group-detail";

export default async function GroupDetailPage({ params }: PageProps<"/groups/[id]">) {
  const { id } = await params;

  return <GroupDetail id={id} />;
}
