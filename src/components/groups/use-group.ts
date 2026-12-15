"use client";

/**
 * 自訂 Hook：載入團購資料，並取出指定代碼的團購與它的訂單。
 */

import { useEffect, useState } from "react";
import { useGroupStore } from "@/store/groupStore";

export function useGroup(id: string) {
  const { groups, orders, fetchGroups } = useGroupStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    void fetchGroups().then(() => setIsLoaded(true));
  }, [fetchGroups]);

  return {
    group: groups.find((group) => group.id === id),
    orders: orders.filter((order) => order.groupId === id),
    isLoaded,
  };
}
