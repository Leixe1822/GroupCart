/**
 * 團購卡片：顯示名稱、狀態、各商品認購進度與截止時間。
 */

import Image from "next/image";
import { Box, LinearProgress, Typography } from "@mui/material";
import RouteButton from "@/components/route-button";
import Panel from "@/components/shared/panel";
import StatusTag from "@/components/shared/status-tag";
import {
  formatGroupDeadline,
  getGroupStatusLabel,
  getProductProgress,
  isGroupAcceptingOrders,
} from "@/lib/groupPresentation";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import type { Group, Order } from "@/types/group";

interface GroupCardProps {
  group: Group;
  orders: Order[];
  now: Date;
}

export default function GroupCard({ group, orders, now }: GroupCardProps) {
  const isOpen = isGroupAcceptingOrders(group, now);
  const coverImage = group.images?.[0];

  return (
    <Panel component="article" sx={{ display: "flex", flexDirection: "column" }}>
      {/* 有上傳照片就用第一張當封面，否則顯示購物袋示意圖 */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: "accent.main",
          borderRadius: "10px",
          height: 110,
          p: coverImage ? 0 : "14px",
          display: "grid",
          placeItems: "center",
        }}
      >
        {coverImage ? (
          <Image
            src={coverImage}
            alt={`${group.name}商品照片`}
            fill
            unoptimized
            style={{ objectFit: "cover" }}
          />
        ) : (
          <Image
            src="/images/hero/shopping-bag.png"
            alt="團購商品示意：GroupCart 購物袋"
            width={419}
            height={452}
            unoptimized
            style={{ width: "auto", height: 82 }}
          />
        )}
      </Box>

      <Box sx={{ mt: "14px", mb: "15px" }}>
        <StatusTag tone={isOpen ? "success" : "neutral"}>
          {isOpen ? "開放參團" : getGroupStatusLabel(group, now)}
        </StatusTag>
      </Box>
      <Typography variant="h3" sx={{ mb: "10px" }}>
        {group.name}
      </Typography>
      <Box sx={{ flexGrow: 1 }}>
        {getProductProgress(group, orders).map(
          ({ product, subscribedQuantity, capacity, percentage }) => (
            <Box key={product.id} sx={{ mb: "14px" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <Typography variant="caption" color="textSecondary">
                  {product.name}認購進度
                </Typography>
                <Box component="span" sx={{ flexShrink: 0 }}>
                  {subscribedQuantity} / {capacity}
                </Box>
              </Box>
              <LinearProgress
                variant="determinate"
                value={percentage}
                aria-label={`${product.name}認購進度`}
                aria-valuetext={`已認購 ${subscribedQuantity} 件，上限 ${capacity} 件`}
              />
              <Box
                sx={{
                  mt: "8px",
                  display: "flex",
                  alignItems: "baseline",
                  flexWrap: "wrap",
                  columnGap: "8px",
                }}
              >
                <Box component="b" sx={{ fontSize: 20, color: "primary.dark" }}>
                  {formatMoney(product.bundlePrice / product.unitsPerBundle)}
                </Box>
                <Typography variant="caption" color="textSecondary">
                  每件
                  {product.unitsPerBundle > 1 &&
                    `・整組 ${formatMoney(product.bundlePrice)}／${product.unitsPerBundle} 件`}
                </Typography>
              </Box>
            </Box>
          ),
        )}
        <Typography variant="caption" color="textSecondary" component="p" sx={{ mb: "14px" }}>
          截止：<time dateTime={group.deadline}>{formatGroupDeadline(group.deadline)}</time>
          （台北時間）
        </Typography>
      </Box>
      <RouteButton
        href={`/groups/${encodeURIComponent(group.id)}`}
        variant="contained"
        sx={{ alignSelf: "flex-start" }}
        aria-label={`${isOpen ? "加入" : "查看"}團購：${group.name}`}
      >
        {isOpen ? "加入團購" : "查看團購"}
      </RouteButton>
    </Panel>
  );
}
