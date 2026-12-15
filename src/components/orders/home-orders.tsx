"use client";

import { useEffect } from "react";
import { Box } from "@mui/material";
import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import RouteButton from "@/components/route-button";
import SectionHeading from "@/components/shared/section-heading";
import { effectiveDailyStatus } from "@/lib/dailyOrderPresentation";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import OrderRows from "./order-rows";

const HOME_ORDER_LIMIT = 3;

/** 首頁只呈現目前身分最近的幾筆訂單，完整清單由工作台提供。 */
export default function HomeOrders({ isHistory = false }: { isHistory?: boolean }) {
  const { orders, currentMemberId, fetchOrders, isLoading, isLoaded, error } = useDailyOrderStore();

  // 進行中與歷史兩個區塊共用同一份資料，只由前者發出請求。
  useEffect(() => {
    if (!isHistory) void fetchOrders();
  }, [fetchOrders, currentMemberId, isHistory]);
  const visibleOrders = orders
    .filter((order) => (effectiveDailyStatus(order) !== "open") === isHistory)
    .slice(-HOME_ORDER_LIMIT)
    .reverse();
  const titleId = isHistory ? "recent-orders-title" : "open-orders-title";

  return (
    <Box component="section" aria-labelledby={titleId} sx={{ my: "30px" }}>
      <SectionHeading
        id={titleId}
        title={isHistory ? "最近訂購紀錄" : "進行中的訂單"}
        action={
          <RouteButton
            href={isHistory ? "/history" : "/orders"}
            endIcon={isHistory ? undefined : <NorthEastRounded />}
          >
            查看全部
          </RouteButton>
        }
      />
      <OrderRows
        orders={visibleOrders}
        currentMemberId={currentMemberId}
        isHistory={isHistory}
        isLoading={isLoading || !isLoaded}
        error={error}
        emptyMessage={
          isHistory ? "目前沒有歷史訂購紀錄。" : "目前沒有進行中的訂單，建立一筆或透過連結加入吧。"
        }
        onRetry={() => void fetchOrders()}
      />
    </Box>
  );
}
