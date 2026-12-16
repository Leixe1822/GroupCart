"use client";

/**
 * 點餐頁內容：選擇品項加入購物車、確認後送出，並可修改或取消自己的明細。
 */

import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";
import RouteButton from "@/components/route-button";
import { useCopy } from "@/components/shared/copy-feedback";
import ListRow from "@/components/shared/list-row";
import Panel from "@/components/shared/panel";
import StatusTag from "@/components/shared/status-tag";
import {
  dailyCategories,
  describeLine,
  formatMoney,
  getHostName,
  orderStatusLabels,
  totalDailyLines,
} from "@/lib/dailyOrderPresentation";
import { estimateUnitPrice } from "@/lib/dailyOrderValidation";
import { formatGroupDeadline } from "@/lib/groupPresentation";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import type { DailyLineInput, DailyOrder } from "@/types/dailyOrder";
import type { GroupStatus } from "@/types/group";
import MockIdentity from "./mock-identity";
import OrderCheckout, { type CartItemView } from "./order-checkout";
import OrderMenuForm from "./order-menu-form";
import OrderSubmittedCard from "./order-submitted-card";
import OrderUnavailable from "./order-unavailable";
import { useOrder } from "./use-order";
import MenuPhotos from "./menu-photos";

interface CartItem extends DailyLineInput {
  key: string;
}

/** 把購物車項目轉成畫面要顯示的標題、選項說明與金額。 */
function toCartView(order: DailyOrder, item: CartItem): CartItemView {
  const product = order.products.find((product) => product.id === item.productId);
  if (!product) return { key: item.key, title: "已不存在的品項", details: "", amount: 0 };
  const options = product.optionGroups.flatMap((group) =>
    group.values
      .filter((value) => item.selections[group.id]?.includes(value.id))
      .map((value) => value.name),
  );

  return {
    key: item.key,
    title: `${product.name} × ${item.quantity}`,
    details: [...options, item.note && `備註：${item.note}`].filter(Boolean).join("・"),
    amount: estimateUnitPrice(product, item.selections) * item.quantity,
  };
}

export default function OrderDetail({ id }: { id: string }) {
  const { order, status, isHost } = useOrder(id);
  const currentMemberId = useDailyOrderStore((state) => state.currentMemberId);

  if (!order || !status) return <OrderUnavailable id={id} />;
  // 切換模擬身分時重建狀態，避免上一個人的購物車被誤送。
  return (
    <ParticipantOrder
      key={currentMemberId}
      order={order}
      status={status}
      isHost={isHost}
      memberId={currentMemberId}
    />
  );
}

export function ParticipantOrder({
  order,
  status,
  isHost,
  memberId,
}: {
  order: DailyOrder;
  status: GroupStatus;
  isHost: boolean;
  memberId: string;
}) {
  const { saveLine, submitCart, cancelLine, isLoading, error } = useDailyOrderStore();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCheckout, setIsCheckout] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  // 已有明細時菜單預設收合，按「再點一份」才展開
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const submittedTitleRef = useRef<HTMLHeadingElement>(null);
  const shouldScrollToSubmitted = useRef(false);
  const { copy, feedback } = useCopy();

  // 送出當下仍是確認畫面，要等切回點餐頁、區塊出現後才能捲動
  useEffect(() => {
    if (isCheckout || !shouldScrollToSubmitted.current) return;
    shouldScrollToSubmitted.current = false;
    submittedTitleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [isCheckout]);

  const isOpen = status === "open";
  const member = order.participants.find((item) => item.id === memberId);
  const myLines = order.lines.filter((line) => line.memberId === memberId);
  const editingLine = myLines.find((line) => line.id === editingId && line.status === "active");
  const hasActiveLines = myLines.some((line) => line.status === "active");
  const isMenuVisible = !hasActiveLines || isMenuExpanded || Boolean(editingLine);
  const cartViews = cart.map((item) => toCartView(order, item));
  const cartAmount = cartViews.reduce((sum, item) => sum + item.amount, 0);

  if (isCheckout && isOpen && cart.length > 0)
    return (
      <OrderCheckout
        items={cartViews}
        initialNickname={member?.nickname ?? ""}
        isLoading={isLoading}
        error={error}
        onBack={() => setIsCheckout(false)}
        onConfirm={async (nickname) => {
          const lines = cart.map(({ productId, quantity, selections, note }) => ({
            productId,
            quantity,
            selections,
            note,
          }));
          if (!(await submitCart(order.id, nickname, lines))) return;
          setCart([]);
          setIsMenuExpanded(false);
          shouldScrollToSubmitted.current = true;
          setIsCheckout(false);
        }}
      />
    );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", my: { xs: "18px", sm: "28px" } }}>
      <Panel sx={{ p: { xs: "16px", sm: "24px" } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: "12px",
            mb: "20px",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h1" sx={{ fontSize: 23 }}>
              {order.storeName}
              {order.category === "other" ? "" : dailyCategories[order.category]}訂購
            </Typography>
            <Typography variant="caption" color="textSecondary" component="p">
              {order.name}・{formatGroupDeadline(order.deadline)} 截單
            </Typography>
          </Box>
          <StatusTag tone={isOpen ? "success" : "neutral"}>{orderStatusLabels[status]}</StatusTag>
        </Box>
        {order.note && (
          <Typography color="textSecondary" sx={{ mb: "15px" }}>
            備註：{order.note}
          </Typography>
        )}
        {order.menuImages && order.menuImages.length > 0 && (
          <MenuPhotos images={order.menuImages} storeName={order.storeName} />
        )}
        {notice && (
          <Alert severity="success" sx={{ mb: "15px" }} onClose={() => setNotice("")}>
            {notice}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: "15px" }}>
            {error}
          </Alert>
        )}
        {isOpen && isMenuVisible && (
          <OrderMenuForm
            key={editingLine?.id ?? "new"}
            order={order}
            line={editingLine}
            isBusy={isLoading}
            onCancel={editingLine && (() => setEditingId(null))}
            onSubmit={async (input) => {
              setNotice("");
              if (!editingLine) {
                setCart([...cart, { ...input, key: crypto.randomUUID() }]);

                return;
              }
              if (await saveLine(order.id, input, editingLine.id)) {
                setEditingId(null);
                setNotice("已更新訂購明細。");
              }
            }}
          />
        )}
        {isOpen && !isMenuVisible && (
          <Button variant="outlined" onClick={() => setIsMenuExpanded(true)}>
            再點一份
          </Button>
        )}
        {!isOpen && <Alert severity="info">訂單已截止或結束，無法新增、修改及取消個人訂購。</Alert>}

        {isOpen && cart.length > 0 && (
          <Box
            component="section"
            aria-labelledby="cart-title"
            sx={{ borderTop: 1, borderColor: "divider", mt: "20px", pt: "20px" }}
          >
            <Typography id="cart-title" variant="h3" component="h2" sx={{ mb: "10px" }}>
              我的訂購內容
            </Typography>
            {cartViews.map((item) => (
              <ListRow key={item.key} title={item.title} subtitle={item.details}>
                <b>{formatMoney(item.amount)}</b>
                <Button
                  variant="outlined"
                  size="small"
                  aria-label={`移除 ${item.title}`}
                  onClick={() => setCart(cart.filter((cartItem) => cartItem.key !== item.key))}
                >
                  移除
                </Button>
              </ListRow>
            ))}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                mt: "16px",
              }}
            >
              <b>總金額 {formatMoney(cartAmount)}</b>
              <Button
                variant="contained"
                onClick={() => {
                  setNotice("");
                  setIsCheckout(true);
                }}
              >
                確認我的訂單
              </Button>
            </Box>
          </Box>
        )}

        {myLines.length > 0 && (
          <Box
            component="section"
            aria-labelledby="submitted-title"
            sx={{ borderTop: 1, borderColor: "divider", mt: "20px", pt: "20px" }}
          >
            <Typography
              id="submitted-title"
              ref={submittedTitleRef}
              variant="h3"
              component="h2"
              sx={{ mb: "10px" }}
            >
              已送出的訂購・{formatMoney(totalDailyLines(myLines))}
            </Typography>
            {hasActiveLines && status !== "cancelled" && (
              <OrderSubmittedCard
                amount={totalDailyLines(myLines)}
                hostName={getHostName(order)}
                editableUntil={isOpen ? formatGroupDeadline(order.deadline) : undefined}
              />
            )}
            {myLines.map((line) => {
              const isActive = line.status === "active";

              return (
                <ListRow
                  key={line.id}
                  title={`${line.productName} × ${line.quantity}${isActive ? "" : "（已取消）"}`}
                  subtitle={describeLine(line)}
                >
                  <b>{formatMoney(line.unitPrice * line.quantity)}</b>
                  {isActive && isOpen && (
                    <>
                      <Button
                        variant="outlined"
                        size="small"
                        disabled={isLoading}
                        aria-label={`修改 ${line.productName}`}
                        onClick={() => {
                          setNotice("");
                          setEditingId(line.id);
                        }}
                      >
                        修改
                      </Button>
                      <Button
                        variant="outlined"
                        size="small"
                        disabled={isLoading}
                        aria-label={`取消 ${line.productName}`}
                        onClick={async () => {
                          if (await cancelLine(order.id, line.id)) setNotice("已取消該筆明細。");
                        }}
                      >
                        取消
                      </Button>
                    </>
                  )}
                </ListRow>
              );
            })}
          </Box>
        )}
      </Panel>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: "12px", mt: "16px" }}>
        <Button
          variant="outlined"
          size="small"
          onClick={() =>
            void copy(`${window.location.origin}/orders/${order.id}`, "已複製分享連結")
          }
        >
          複製分享連結
        </Button>
        {isHost && (
          <RouteButton href={`/orders/${order.id}/manage`} variant="outlined" size="small">
            管理這筆訂單
          </RouteButton>
        )}
      </Box>
      {feedback}
      <MockIdentity />
    </Box>
  );
}
