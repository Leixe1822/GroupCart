"use client";

import { useEffect } from "react";
import { Typography } from "@mui/material";
import WorkspaceShell from "@/components/layout/workspace-shell";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import MockIdentity from "./mock-identity";
import OrderRows from "./order-rows";

/** 工作台「訂單管理」入口：先選擇自己發起的訂單，再進入單筆管理頁。 */
export default function HostedOrders() {
  const { orders, currentMemberId, fetchOrders, isLoading, isLoaded, error } = useDailyOrderStore();

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders, currentMemberId]);

  return (
    <WorkspaceShell>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        訂單管理
      </Typography>
      <Typography color="textSecondary" sx={{ mb: "15px" }}>
        選擇你發起的訂單，查看統計與收款。
      </Typography>
      <OrderRows
        orders={orders.filter((order) => order.hostId === currentMemberId).reverse()}
        currentMemberId={currentMemberId}
        isLoading={isLoading || !isLoaded}
        error={error}
        emptyMessage="你還沒有發起訂單。"
        onRetry={() => void fetchOrders()}
      />
      <MockIdentity />
    </WorkspaceShell>
  );
}
