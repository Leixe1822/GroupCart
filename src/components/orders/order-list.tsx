/** 我的訂單與歷史清單，保留共用篩選及手機總覽配置。 */
"use client";

import { useEffect, useState } from "react";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import WorkspaceShell from "@/components/layout/workspace-shell";
import RouteButton from "@/components/route-button";
import StatCard from "@/components/shared/stat-card";
import {
  effectiveDailyStatus,
  formatMoney,
  getUnpaidParticipants,
  totalDailyLines,
} from "@/lib/dailyOrderPresentation";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import JoinOrderPanel from "./join-order-panel";
import MockIdentity from "./mock-identity";
import MyGroups from "./my-groups";
import OrderRows from "./order-rows";
import OrderToolbar, { emptyOrderFilters, matchesOrderFilters } from "./order-toolbar";

const OVERVIEW_HISTORY_LIMIT = 3;

/** 我的訂單總覽與歷史紀錄共用同一份資料、篩選與工作台版面。 */
export default function OrderList({ isHistory = false }: { isHistory?: boolean }) {
  const { orders, currentMemberId, fetchOrders, isLoading, isLoaded, error } = useDailyOrderStore();

  const [mode, setMode] = useState<"daily" | "group-buy">("daily");
  const [filters, setFilters] = useState(emptyOrderFilters);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders, currentMemberId]);

  // 進行中的訂單（還沒截止）
  const openOrders = orders.filter((order) => effectiveDailyStatus(order) === "open");

  // 自己發起的訂單中，還沒付款的人數
  const unpaidCount = orders
    .filter((order) => order.hostId === currentMemberId && order.status !== "cancelled")
    .reduce((count, order) => count + getUnpaidParticipants(order).length, 0);

  // 套用搜尋與篩選條件，最新的排在最前面
  const visibleOrders = orders
    .filter((order) =>
      matchesOrderFilters(filters, {
        text: `${order.name} ${order.storeName}`,
        isHost: order.hostId === currentMemberId,
        isParticipant: order.participants.some((member) => member.id === currentMemberId),
        status: effectiveDailyStatus(order),
      }),
    )
    .reverse();
  const currentOrders = visibleOrders.filter((order) => effectiveDailyStatus(order) === "open");
  const pastOrders = visibleOrders.filter((order) => effectiveDailyStatus(order) !== "open");
  const rowProps = {
    currentMemberId,
    isLoading: isLoading || !isLoaded,
    error,
    onRetry: () => void fetchOrders(),
  };

  return (
    <WorkspaceShell>
      {isHistory ? (
        <Typography variant="h1" sx={{ mb: "8px" }}>
          歷史紀錄
        </Typography>
      ) : (
        <>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              mb: "15px",
            }}
          >
            <Box>
              <Typography
                variant="h1"
                sx={{ mb: { xs: 0, md: "8px" }, fontSize: { xs: 26, md: 29 } }}
              >
                我的訂單
              </Typography>
              <Typography color="textSecondary" sx={{ display: { xs: "none", md: "block" } }}>
                今天想一起訂什麼？
              </Typography>
            </Box>
            <RouteButton href="/orders/create" variant="contained" sx={{ flexShrink: 0 }}>
              ＋ 建立訂單
            </RouteButton>
          </Box>
          <Box
            component="section"
            aria-label="訂單統計"
            sx={{
              display: "grid",
              gap: { xs: "8px", md: "14px" },
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              "& > div": { p: { xs: "10px", md: "16px" } },
              "& > div > div:last-child": {
                fontSize: { xs: 20, md: 27 },
                overflowWrap: { xs: "anywhere", md: "normal" },
                lineHeight: { xs: 1.3, md: "inherit" },
              },
            }}
          >
            <StatCard title="進行中" value={`${openOrders.length} 筆`} />
            <StatCard
              title="本次訂購總額"
              value={formatMoney(
                openOrders.reduce((sum, order) => sum + totalDailyLines(order.lines), 0),
              )}
            />
            <StatCard title="待確認收款" value={`${unpaidCount} 人`} />
          </Box>
        </>
      )}
      <Tabs
        value={mode}
        onChange={(_, value: "daily" | "group-buy") => setMode(value)}
        aria-label="訂購情境"
      >
        <Tab value="daily" label="日常訂購" id="mode-tab-daily" aria-controls="mode-panel" />
        <Tab
          value="group-buy"
          label="團購拼單"
          id="mode-tab-group-buy"
          aria-controls="mode-panel"
        />
      </Tabs>
      <Box role="tabpanel" id="mode-panel" aria-labelledby={`mode-tab-${mode}`}>
        <OrderToolbar filters={filters} onChange={setFilters} compactMobile={!isHistory} />
        {mode === "group-buy" ? (
          <MyGroups filters={filters} isHistory={isHistory} />
        ) : (
          <>
            {!isHistory && (
              <OrderRows
                {...rowProps}
                orders={currentOrders}
                emptyMessage="目前沒有符合條件的進行中訂單，建立一筆或透過連結加入吧。"
              />
            )}
            {isHistory && (
              <OrderRows
                {...rowProps}
                orders={pastOrders}
                isHistory
                emptyMessage="目前沒有符合條件的歷史訂購紀錄。"
              />
            )}
            {!isHistory && !error && pastOrders.length > 0 && (
              <Box component="section" aria-labelledby="past-orders-title" sx={{ mt: "30px" }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: "10px",
                  }}
                >
                  <Typography id="past-orders-title" variant="h3" component="h2">
                    歷史訂單
                  </Typography>
                  <RouteButton href="/history" size="small">
                    查看全部
                  </RouteButton>
                </Box>
                <OrderRows
                  {...rowProps}
                  orders={pastOrders.slice(0, OVERVIEW_HISTORY_LIMIT)}
                  isHistory
                  emptyMessage=""
                />
              </Box>
            )}
          </>
        )}
      </Box>
      {!isHistory && <JoinOrderPanel />}
      <MockIdentity />
    </WorkspaceShell>
  );
}
