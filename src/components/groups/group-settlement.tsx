"use client";

/**
 * 團購結算內容：列出成立與未成立的訂單、各商品單價及每人應付金額。
 */

import {
  Alert,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import WorkspaceShell from "@/components/layout/workspace-shell";
import RouteButton from "@/components/route-button";
import Panel from "@/components/shared/panel";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import { formatGroupDeadline, isGroupAcceptingOrders } from "@/lib/groupPresentation";
import { previewGroupSettlement } from "@/lib/groupSettlement";
import { useGroupStore } from "@/store/groupStore";
import GroupUnavailable from "./group-unavailable";
import { PaymentTable, TotalCard } from "./payment-summary";
import { useGroup } from "./use-group";

export default function GroupSettlement({ id }: { id: string }) {
  const { group, orders, isLoaded } = useGroup(id);
  const members = useGroupStore((state) => state.members);

  if (!group)
    return (
      <WorkspaceShell>
        <GroupUnavailable title="團購結算" isLoaded={isLoaded} />
      </WorkspaceShell>
    );

  // 依目前訂單試算結算結果（含條件式參團的排除）
  const settlement = previewGroupSettlement(group, orders);
  const shippingRule = group.pricingRules.find((rule) => rule.type === "free_shipping");
  const isOpen = isGroupAcceptingOrders(group, new Date());
  const getMemberName = (memberId: string) =>
    members.find((member) => member.id === memberId)?.nickname ?? memberId;

  // 因價格條件未達成而不列入結算的團員名稱（去除重複）
  const excludedNames = [
    ...new Set(
      orders
        .filter((order) => settlement.excludedOrderIds.includes(order.id))
        .map((order) => getMemberName(order.memberId)),
    ),
  ];

  return (
    <WorkspaceShell>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        {group.name}結算
      </Typography>
      <Typography color="textSecondary" sx={{ mb: "15px" }}>
        {formatGroupDeadline(group.deadline)} 截止・
        {group.shippingAllocation === "equal" ? "運費平均分攤" : "運費依消費比例分攤"}
      </Typography>
      {isOpen && (
        <Alert severity="info" sx={{ mb: "14px" }}>
          團購仍開放認購，以下為依目前數量計算的試算，截止前金額可能改變。
        </Alert>
      )}
      {excludedNames.length > 0 && (
        <Alert severity="warning" sx={{ mb: "14px" }}>
          {excludedNames.join("、")}設定的最高單價尚未達成，該筆認購不列入試算。
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gap: "20px",
          alignItems: "start",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(240px, 1fr)" },
        }}
      >
        <Panel>
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            商品拆分
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>商品</TableCell>
                  <TableCell>適用單價</TableCell>
                  <TableCell>認購數量</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {settlement.products.map(({ product, quantity, unitPrice, missingUnits }) => (
                  <TableRow key={product.id}>
                    <TableCell sx={{ whiteSpace: "normal" }}>
                      {product.name}
                      {missingUnits > 0 && (
                        <Typography variant="caption" color="textSecondary" component="p">
                          還缺 {missingUnits} 件才能湊滿整組，未補足時需另行協調
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{formatMoney(unitPrice)}</TableCell>
                    <TableCell>{quantity} 件</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Panel>
        <TotalCard
          title="結算預覽"
          totalLabel={isOpen ? "預估結算金額" : "最終結算金額"}
          summary={settlement}
        />
      </Box>
      <PaymentTable
        summary={settlement}
        freeShippingThreshold={
          shippingRule?.type === "free_shipping" ? shippingRule.threshold : null
        }
        getMemberName={getMemberName}
      />
      <RouteButton href={`/groups/${id}`} variant="outlined">
        返回團購
      </RouteButton>
    </WorkspaceShell>
  );
}
