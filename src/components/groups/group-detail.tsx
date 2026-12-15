"use client";

/**
 * 團購詳細頁內容：顯示商品與進度，讓目前身分加入、修改或取消認購。
 */

import { useState } from "react";
import Image from "next/image";
import { Alert, Box, Button, Typography } from "@mui/material";
import RouteButton from "@/components/route-button";
import ListRow from "@/components/shared/list-row";
import Panel from "@/components/shared/panel";
import QuantityStepper from "@/components/shared/quantity-stepper";
import StatusTag from "@/components/shared/status-tag";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import {
  formatGroupDeadline,
  getGroupStatusLabel,
  getProductProgress,
  isGroupAcceptingOrders,
} from "@/lib/groupPresentation";
import { useGroupStore } from "@/store/groupStore";
import type { Order } from "@/types/group";
import BundleProgress from "./bundle-progress";
import GroupUnavailable from "./group-unavailable";
import { useGroup } from "./use-group";

const orderStatusText = { pending: "待確認", confirmed: "已確認", cancelled: "已取消" };

export default function GroupDetail({ id }: { id: string }) {
  const { group, orders, isLoaded } = useGroup(id);
  const { joinGroup, updateOrder, cancelOrder, currentMemberId, error, isLoading } =
    useGroupStore();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [notice, setNotice] = useState("");

  if (!group) return <GroupUnavailable title="團購資訊" isLoaded={isLoaded} />;

  // 依目前時間判斷團購是否還能認購
  const isOpen = isGroupAcceptingOrders(group, new Date());
  const myOrders = orders.filter((order) => order.memberId === currentMemberId);
  // 有填數量的商品，以及要送出的認購項目
  const selected = group.products.filter((product) => quantities[product.id] > 0);
  const items = selected.map((product) => ({
    productId: product.id,
    quantity: quantities[product.id],
  }));
  // 整組單價可能除不盡，先以分為單位四捨五入作為參考，正式金額以結算分攤為準。
  const subtotal = selected.reduce(
    (sum, product) =>
      sum + Math.round((product.bundlePrice * quantities[product.id]) / product.unitsPerBundle),
    0,
  );
  // 目前身分在這個商品已認購的件數（取消的訂單不算）
  const getMyQuantity = (productId: string) =>
    myOrders
      .filter((order) => order.status !== "cancelled")
      .flatMap((order) => order.items)
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const getEditingQuantity = (productId: string) =>
    editingOrder?.items.find((item) => item.productId === productId)?.quantity ?? 0;

  /** 結束編輯模式並清空已選數量。 */
  function stopEditing() {
    setEditingOrder(null);
    setQuantities({});
  }

  /** 送出認購：編輯中就更新原訂單，否則新增一筆訂單。 */
  async function submit() {
    const condition = editingOrder?.condition ?? { type: "unconditional" as const };
    const isSaved = editingOrder
      ? await updateOrder(editingOrder.id, { items, condition })
      : await joinGroup({ groupId: id, items, condition });
    if (!isSaved) return;
    setNotice(editingOrder ? "已更新認購數量" : "已加入模擬團購");
    stopEditing();
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", my: "28px" }}>
      <Box
        sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" sx={{ mb: "8px" }}>
            {group.name}
          </Typography>
          <Typography variant="caption" color="textSecondary" component="p">
            {group.description && `${group.description}・`}
            {formatGroupDeadline(group.deadline)} 截止
          </Typography>
        </Box>
        <StatusTag tone={isOpen ? "success" : "neutral"}>
          {getGroupStatusLabel(group, new Date())}
        </StatusTag>
      </Box>
      {/* 團購發起人上傳的商品照片 */}
      {group.images && group.images.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gap: "10px",
            mt: "20px",
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          }}
        >
          {group.images.map((image, index) => (
            <Box
              key={`${index}-${image.slice(-12)}`}
              sx={{
                position: "relative",
                aspectRatio: "1 / 1",
                borderRadius: "10px",
                overflow: "hidden",
                border: 1,
                borderColor: "divider",
              }}
            >
              <Image
                src={image}
                alt={`${group.name}商品照片 ${index + 1}`}
                fill
                unoptimized
                style={{ objectFit: "cover" }}
              />
            </Box>
          ))}
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: "14px" }}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ mt: "14px" }} onClose={() => setNotice("")}>
          {notice}
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gap: "20px",
          alignItems: "start",
          mt: "20px",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(240px, 1fr)" },
        }}
      >
        <Panel>
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            選擇商品
          </Typography>
          {getProductProgress(group, orders).map(({ product, subscribedQuantity, capacity }) => (
            <Box
              key={product.id}
              sx={{
                py: "14px",
                borderBottom: 1,
                borderColor: "divider",
                "&:last-child": { borderBottom: 0 },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <Box>
                  <b>{product.name}</b>
                  <Box>
                    {formatMoney(product.bundlePrice / product.unitsPerBundle)}／件{" "}
                    <Typography variant="caption" color="textSecondary">
                      {product.unitsPerBundle > 1 &&
                        `整組 ${formatMoney(product.bundlePrice)}・${product.unitsPerBundle} 件・`}
                      原價 {formatMoney(product.singlePrice)}
                    </Typography>
                  </Box>
                </Box>
                <QuantityStepper
                  label={`${product.name}認購數量`}
                  value={quantities[product.id] ?? 0}
                  min={0}
                  max={capacity - subscribedQuantity + getEditingQuantity(product.id)}
                  disabled={!isOpen || isLoading}
                  onChange={(quantity) => setQuantities({ ...quantities, [product.id]: quantity })}
                />
              </Box>
              <BundleProgress
                claimed={subscribedQuantity}
                capacity={capacity}
                mine={getMyQuantity(product.id)}
                unitsPerBundle={product.unitsPerBundle}
                label={`${product.name}認購進度`}
              />
            </Box>
          ))}
        </Panel>
        <Panel sx={{ position: { md: "sticky" }, top: 18 }}>
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            {editingOrder ? "修改認購" : "我的購物車"}
          </Typography>
          {selected.length === 0 && (
            <Typography color="textSecondary" sx={{ mb: "15px" }}>
              尚未選擇商品
            </Typography>
          )}
          {selected.map((product) => (
            <ListRow key={product.id} title={`${product.name} × ${quantities[product.id]}`} />
          ))}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b>商品小計</b>
            <Box component="b" sx={{ fontSize: 20 }}>
              {formatMoney(subtotal)}
            </Box>
          </Box>
          <Typography variant="caption" color="textSecondary" component="p">
            未含級距優惠、折扣與運費，實際金額請見結算試算。
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px", mt: "15px" }}>
            <Button
              variant="contained"
              disabled={!isOpen || isLoading || items.length === 0}
              onClick={() => void submit()}
            >
              {editingOrder ? "儲存修改" : "加入團購"}
            </Button>
            {editingOrder && (
              <Button variant="outlined" onClick={stopEditing}>
                放棄修改
              </Button>
            )}
          </Box>
        </Panel>
      </Box>
      <Box component="section" aria-labelledby="my-group-orders" sx={{ my: "30px" }}>
        <Typography id="my-group-orders" variant="h2" sx={{ mb: "14px" }}>
          我的認購
        </Typography>
        <Panel sx={{ py: "4px", px: "18px" }}>
          {myOrders.length === 0 && (
            <Typography color="textSecondary" sx={{ py: "16px" }}>
              你還沒有認購這個團購。
            </Typography>
          )}
          {myOrders.map((order) => (
            <ListRow
              key={order.id}
              title={order.items
                .map(
                  (item) =>
                    `${group.products.find((product) => product.id === item.productId)?.name} × ${item.quantity}`,
                )
                .join("、")}
            >
              <StatusTag tone={order.status === "cancelled" ? "neutral" : "success"}>
                {orderStatusText[order.status]}
              </StatusTag>
              {order.status === "pending" && (
                <>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={isLoading || !isOpen}
                    onClick={() => {
                      setNotice("");
                      setEditingOrder(order);
                      setQuantities(
                        Object.fromEntries(
                          order.items.map((item) => [item.productId, item.quantity]),
                        ),
                      );
                    }}
                  >
                    修改
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={isLoading || !isOpen}
                    onClick={async () => {
                      if (!(await cancelOrder(order.id))) return;
                      setNotice("已取消認購");
                      if (editingOrder?.id === order.id) stopEditing();
                    }}
                  >
                    取消
                  </Button>
                </>
              )}
            </ListRow>
          ))}
        </Panel>
        <Typography
          variant="caption"
          color="textSecondary"
          component="p"
          sx={{ mt: "8px", mb: "14px" }}
        >
          目前使用既有測試身分與模擬資料，重新整理後會重設。
        </Typography>
        <RouteButton href={`/groups/${id}/settlement`} variant="outlined">
          查看結算試算
        </RouteButton>
      </Box>
    </Box>
  );
}
