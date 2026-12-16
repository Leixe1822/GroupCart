"use client";

/**
 * 單筆訂單管理內容：統計、明細、收款、複製店家訂單文字、截單與完成。
 */

import { useState } from "react";
import MoreVert from "@mui/icons-material/MoreVert";
import { Alert, Box, Button, Typography, IconButton, Menu, MenuItem } from "@mui/material";
import WorkspaceShell from "@/components/layout/workspace-shell";
import RouteButton from "@/components/route-button";
import { useCopy } from "@/components/shared/copy-feedback";
import StatusTag from "@/components/shared/status-tag";
import {
  formatParticipantDetails,
  formatStoreSummary,
  getHostName,
  orderStatusLabels,
} from "@/lib/dailyOrderPresentation";
import { formatGroupDeadline } from "@/lib/groupPresentation";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import EditMenuDialog from "./edit-menu-dialog";
import EditOrderInfoDialog from "./edit-order-info-dialog";
import MenuPhotosEditor from "./menu-photos-editor";
import MockIdentity from "./mock-identity";
import OrderDashboard from "./order-dashboard";
import OrderUnavailable from "./order-unavailable";
import ReopenOrderButton from "./reopen-order-button";
import { useOrder } from "./use-order";

export default function OrderManagement({ id }: { id: string }) {
  const { order, status, isHost } = useOrder(id);
  const { setStatus, setPayment, isLoading, error } = useDailyOrderStore();
  const { copy, feedback } = useCopy();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isEditingMenu, setIsEditingMenu] = useState(false);

  if (!order || !status)
    return (
      <WorkspaceShell>
        <OrderUnavailable id={id} />
      </WorkspaceShell>
    );

  // 已完成或已取消的訂單不能再改狀態
  const isEnded = status === "completed" || status === "cancelled";
  const actionRowStyle = { display: "flex", flexWrap: "wrap", gap: "12px" };

  return (
    <WorkspaceShell>
      <Box
        sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="textSecondary" component="p">
            ORDER MANAGEMENT
          </Typography>
          <Typography variant="h1" sx={{ mb: "8px" }}>
            {order.name}
          </Typography>
          <Typography variant="caption" color="textSecondary" component="p">
            發起人：{getHostName(order)}・{order.storeName}・{formatGroupDeadline(order.deadline)}{" "}
            截單
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            gap: "12px",
            flexShrink: 0,
          }}
        >
          <StatusTag tone={status === "open" ? "success" : "neutral"}>
            {orderStatusLabels[status]}
          </StatusTag>
          {isHost && (
            <Button
              variant="contained"
              size="small"
              sx={{ display: { xs: "none", md: "inline-flex" } }}
              disabled={order.lines.length === 0}
              onClick={() =>
                void copy(formatParticipantDetails(order), "已複製參與者明細，可貼到試算表或訊息")
              }
            >
              匯出訂單
            </Button>
          )}
          {isHost && (
            <IconButton
              aria-label="更多訂單操作"
              aria-controls={menuAnchor ? "order-actions-menu" : undefined}
              aria-haspopup="menu"
              aria-expanded={Boolean(menuAnchor)}
              onClick={(event) => setMenuAnchor(event.currentTarget)}
              sx={{ display: { xs: "inline-flex", md: "none" }, minWidth: 44, minHeight: 44 }}
            >
              <MoreVert />
            </IconButton>
          )}
          {isHost && (
            <Menu
              id="order-actions-menu"
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={() => setMenuAnchor(null)}
              keepMounted
              sx={{ display: { xs: "block", md: "none" } }}
            >
              {status === "open" && (
                <MenuItem
                  disabled={isLoading}
                  onClick={() => {
                    setMenuAnchor(null);
                    setIsEditingInfo(true);
                  }}
                >
                  編輯訂單
                </MenuItem>
              )}
              {status === "open" && (
                <MenuItem
                  disabled={isLoading}
                  onClick={() => {
                    setMenuAnchor(null);
                    setIsEditingMenu(true);
                  }}
                >
                  編輯菜單
                </MenuItem>
              )}
              <MenuItem
                disabled={order.lines.length === 0}
                onClick={() => {
                  setMenuAnchor(null);
                  void copy(
                    formatParticipantDetails(order),
                    "已複製參與者明細，可貼到試算表或訊息",
                  );
                }}
              >
                匯出訂單
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setMenuAnchor(null);
                  void copy(formatStoreSummary(order), "已複製店家訂單");
                }}
              >
                複製訂單
              </MenuItem>
              <ReopenOrderButton orderId={id} asMenuItem onOpen={() => setMenuAnchor(null)} />
              {!isEnded && (
                <MenuItem
                  disabled={isLoading}
                  sx={{ color: "error.main" }}
                  onClick={() => {
                    setMenuAnchor(null);
                    void setStatus(id, "cancelled");
                  }}
                >
                  取消訂單
                </MenuItem>
              )}
            </Menu>
          )}
        </Box>
      </Box>
      {error && (
        <Alert severity="error" sx={{ mt: "14px" }}>
          {error}
        </Alert>
      )}
      {!isHost ? (
        <Alert severity="warning" sx={{ my: "20px" }}>
          只有發起人可以管理此訂單。請切回發起人的模擬身分。
        </Alert>
      ) : (
        <>
          {order.note && (
            <Typography color="textSecondary" sx={{ mt: "10px" }}>
              備註：{order.note}
            </Typography>
          )}
          <MenuPhotosEditor
            orderId={id}
            storeName={order.storeName}
            images={order.menuImages ?? []}
            canEdit={status !== "cancelled"}
          />
          <OrderDashboard
            order={order}
            isLoading={isLoading}
            canChangePayment={status !== "cancelled"}
            actions={
              <Box
                sx={{
                  display: { xs: "grid", md: "none" },
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: "12px",
                  mb: "20px",
                  "& .MuiButton-root": { minHeight: 44 },
                }}
              >
                <Button
                  variant="contained"
                  onClick={() =>
                    void copy(
                      `${window.location.origin}/orders/${order.id}`,
                      "已複製分享連結，可貼到 LINE 群組",
                    )
                  }
                >
                  分享訂單
                </Button>
                <RouteButton href={`/orders/${id}`} variant="outlined">
                  參與訂購
                </RouteButton>
              </Box>
            }
            onPaymentChange={(memberId, payment) => void setPayment(id, memberId, payment)}
          />
          <Box sx={{ ...actionRowStyle, mt: "30px", "& .MuiButton-root": { minHeight: 44 } }}>
            <Box sx={{ ...actionRowStyle, display: { xs: "none", md: "flex" } }}>
              {status === "open" && (
                <Button
                  variant="outlined"
                  disabled={isLoading}
                  onClick={() => setIsEditingInfo(true)}
                >
                  編輯訂單
                </Button>
              )}
              {status === "open" && (
                <Button
                  variant="outlined"
                  disabled={isLoading}
                  onClick={() => setIsEditingMenu(true)}
                >
                  編輯菜單
                </Button>
              )}
              <Button
                variant="outlined"
                onClick={() => void copy(formatStoreSummary(order), "已複製店家訂單")}
              >
                複製訂單
              </Button>
              <Button
                variant="outlined"
                onClick={() =>
                  void copy(
                    `${window.location.origin}/orders/${order.id}`,
                    "已複製分享連結，可貼到 LINE 群組",
                  )
                }
              >
                分享訂單
              </Button>
              <RouteButton href={`/orders/${id}`} variant="outlined">
                前往參與訂購
              </RouteButton>
              <ReopenOrderButton orderId={id} />
            </Box>

            {/* 訂單還沒結束時，截止／完成與取消按鈕接在同一列 */}
            {!isEnded && (
              <>
                {status === "open" ? (
                  <Button
                    variant="contained"
                    disabled={isLoading}
                    onClick={() => void setStatus(id, "closed")}
                  >
                    截止訂購
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    disabled={isLoading}
                    onClick={() => void setStatus(id, "completed")}
                  >
                    標記已完成
                  </Button>
                )}
                <Button
                  variant="outlined"
                  color="error"
                  sx={{ display: { xs: "none", md: "inline-flex" } }}
                  disabled={isLoading}
                  onClick={() => void setStatus(id, "cancelled")}
                >
                  取消訂單
                </Button>
              </>
            )}
          </Box>
          {/* 編輯途中截單時保留對話框，讓發起人看到無法儲存的原因 */}
          {isEditingInfo && (
            <EditOrderInfoDialog order={order} onClose={() => setIsEditingInfo(false)} />
          )}
          {isEditingMenu && (
            <EditMenuDialog order={order} onClose={() => setIsEditingMenu(false)} />
          )}
          {feedback}
          <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: "16px" }}>
            訂單代碼：{order.id}
          </Typography>
        </>
      )}
      <MockIdentity />
    </WorkspaceShell>
  );
}
