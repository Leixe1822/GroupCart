"use client";

/**
 * 我的訂單中的「團購」分頁：列出自己發起或參與的團購。
 */

import { useEffect } from "react";
import { Alert, Button, Typography } from "@mui/material";
import ShoppingBasketRounded from "@mui/icons-material/ShoppingBasketRounded";
import RouteButton from "@/components/route-button";
import ListRow from "@/components/shared/list-row";
import Panel from "@/components/shared/panel";
import StatusTag from "@/components/shared/status-tag";
import { orderStatusLabels } from "@/lib/dailyOrderPresentation";
import { formatGroupDeadline, isGroupAcceptingOrders } from "@/lib/groupPresentation";
import { useGroupStore } from "@/store/groupStore";
import { matchesOrderFilters, type OrderFilters } from "./order-toolbar";

export default function MyGroups({
  filters,
  isHistory,
}: {
  filters: OrderFilters;
  isHistory: boolean;
}) {
  const { groups, orders, currentMemberId, fetchGroups, isLoading, error } = useGroupStore();

  useEffect(() => {
    void fetchGroups();
  }, [fetchGroups]);

  // 只保留自己發起或參與、且符合篩選條件的團購
  const visibleGroups = groups.flatMap((group) => {
    const isHost = group.hostId === currentMemberId;
    const isParticipant = orders.some(
      (order) =>
        order.groupId === group.id &&
        order.memberId === currentMemberId &&
        order.status !== "cancelled",
    );
    const status =
      group.status === "open" && !isGroupAcceptingOrders(group, new Date())
        ? ("closed" as const)
        : group.status;
    const isVisible =
      (isHost || isParticipant) &&
      (!isHistory || status !== "open") &&
      matchesOrderFilters(filters, { text: group.name, isHost, isParticipant, status });

    return isVisible ? [{ group, isHost, status }] : [];
  });
  if (error)
    return (
      <Alert
        severity="error"
        action={
          <Button size="small" onClick={() => void fetchGroups()}>
            重試
          </Button>
        }
      >
        {error}
      </Alert>
    );

  return (
    <>
      <Panel sx={{ py: "4px", px: "18px" }}>
        {isLoading && (
          <Typography role="status" color="textSecondary" sx={{ py: "16px" }}>
            載入團購中……
          </Typography>
        )}
        {!isLoading && visibleGroups.length === 0 && (
          <Typography color="textSecondary" sx={{ py: "16px" }}>
            目前沒有符合條件的團購。
          </Typography>
        )}
        {!isLoading &&
          visibleGroups.map(({ group, isHost, status }) => (
            <ListRow
              key={group.id}
              icon={<ShoppingBasketRounded fontSize="inherit" />}
              title={group.name}
              subtitle={`${isHost ? "我發起的" : "我參與的"}・${formatGroupDeadline(group.deadline)} 截止`}
            >
              <StatusTag tone={status === "open" ? "success" : "neutral"}>
                {status === "open" ? "開放參團" : orderStatusLabels[status]}
              </StatusTag>
              <RouteButton
                href={`/groups/${group.id}`}
                variant="outlined"
                size="small"
                aria-label={`查看團購：${group.name}`}
              >
                查看
              </RouteButton>
            </ListRow>
          ))}
      </Panel>
      <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: "8px" }}>
        團購為既有模擬資料與測試身分，重新整理後會重設。
      </Typography>
    </>
  );
}
