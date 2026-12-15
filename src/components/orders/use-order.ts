"use client";

import { useEffect, useState } from "react";
import { effectiveDailyStatus } from "@/lib/dailyOrderPresentation";
import { useDailyOrderStore } from "@/store/dailyOrderStore";

const CLOCK_INTERVAL_MS = 1000;

/** 載入單筆訂單，並讓截止狀態隨時間更新；實際寫入仍由 API 以最新時間把關。 */
export function useOrder(id: string) {
  const { currentOrder, currentMemberId, fetchOrder } = useDailyOrderStore();

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    void fetchOrder(id);
  }, [fetchOrder, id, currentMemberId]);
  useEffect(() => {
    // 每秒更新目前時間，讓「訂購中 → 已截止」能在畫面上自動切換
    const timer = setInterval(() => setNow(new Date()), CLOCK_INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);
  const order = currentOrder?.id === id ? currentOrder : null;

  return {
    order,
    status: order && effectiveDailyStatus(order, now ?? new Date()),
    isHost: order?.hostId === currentMemberId,
  };
}
