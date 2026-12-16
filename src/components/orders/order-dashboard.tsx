"use client";

/**
 * 訂單管理的三個分頁：參與者明細、品項統計、收款管理。
 */

import { useState, type ReactNode } from "react";
import {
  Box,
  Button,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from "@mui/material";
import Panel from "@/components/shared/panel";
import StatCard from "@/components/shared/stat-card";
import StatusTag from "@/components/shared/status-tag";
import {
  countActiveUnits,
  describeLine,
  formatMoney,
  getUnpaidParticipants,
  summarizeDailyOrder,
  totalDailyLines,
} from "@/lib/dailyOrderPresentation";
import type { DailyOrder } from "@/types/dailyOrder";

type DashboardTab = "participants" | "items" | "payments";

interface DashboardProps {
  order: DailyOrder;
  actions?: ReactNode;
  isLoading: boolean;
  canChangePayment: boolean;
  onPaymentChange: (memberId: string, status: "paid" | "unpaid") => void;
}

const tabs: { value: DashboardTab; label: string }[] = [
  { value: "participants", label: "參與者明細" },
  { value: "items", label: "品項統計" },
  { value: "payments", label: "收款管理" },
];

const wrappingCell = { whiteSpace: "normal", minWidth: 150 };

export default function OrderDashboard({
  order,
  actions,
  isLoading,
  canChangePayment,
  onPaymentChange,
}: DashboardProps) {
  const [tab, setTab] = useState<DashboardTab>("participants");

  // 尚未收款的總金額：只加總還沒付款的參與者
  const outstanding = getUnpaidParticipants(order).reduce((sum, member) => sum + member.amount, 0);

  return (
    <>
      <Box
        component="section"
        aria-label="訂單統計"
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "14px",
          my: "30px",
        }}
      >
        <StatCard title="參與人數" value={`${order.participants.length} 人`} />
        <StatCard title="訂購數量" value={`${countActiveUnits(order.lines)} 件`} />
        <StatCard title="訂單總額" value={formatMoney(totalDailyLines(order.lines))} />
        <StatCard title="尚未收款" value={formatMoney(outstanding)} emphasized />
      </Box>
      {actions}
      <Tabs
        value={tab}
        onChange={(_, value: DashboardTab) => setTab(value)}
        variant="scrollable"
        scrollButtons={false}
        aria-label="訂單管理內容"
      >
        {tabs.map((item) => (
          <Tab
            key={item.value}
            value={item.value}
            label={item.label}
            id={`tab-${item.value}`}
            aria-controls={`panel-${item.value}`}
          />
        ))}
      </Tabs>
      <Panel role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "items" ? (
          <ItemTable order={order} />
        ) : (
          <ParticipantTable
            order={order}
            isPayment={tab === "payments"}
            isDisabled={isLoading || !canChangePayment}
            onPaymentChange={onPaymentChange}
          />
        )}
      </Panel>
    </>
  );
}

function ItemTable({ order }: { order: DailyOrder }) {
  const rows = summarizeDailyOrder(order);
  if (rows.length === 0) return <Typography color="textSecondary">尚無有效訂購明細。</Typography>;

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>品項</TableCell>
            <TableCell>客製化</TableCell>
            <TableCell>金額</TableCell>
            <TableCell>數量</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              <TableCell>{row.productName}</TableCell>
              <TableCell sx={wrappingCell}>{row.options || "—"}</TableCell>
              <TableCell>{formatMoney(row.amount)}</TableCell>
              <TableCell>{row.quantity} 件</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function ParticipantTable({
  order,
  isPayment,
  isDisabled,
  onPaymentChange,
}: {
  order: DailyOrder;
  isPayment: boolean;
  isDisabled: boolean;
  onPaymentChange: DashboardProps["onPaymentChange"];
}) {
  if (order.participants.length === 0)
    return <Typography color="textSecondary">尚無參與者，分享連結邀請同事加入吧。</Typography>;

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>參與者</TableCell>
            <TableCell>{isPayment ? "應收金額" : "商品 / 客製化"}</TableCell>
            <TableCell>{isPayment ? "付款狀態" : "應付金額"}</TableCell>
            <TableCell>操作</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {order.participants.map((member) => {
            const lines = order.lines.filter((line) => line.memberId === member.id);
            const amount = formatMoney(totalDailyLines(lines));
            const isPaid = member.paymentStatus === "paid";

            return (
              <TableRow key={member.id}>
                <TableCell>{member.nickname}</TableCell>
                {isPayment ? (
                  <TableCell>{amount}</TableCell>
                ) : (
                  <TableCell sx={wrappingCell}>
                    {lines.length === 0 && "尚未選購"}
                    {lines.map((line) => (
                      <Box
                        key={line.id}
                        sx={{ "& + &": { mt: "8px" }, opacity: line.status === "active" ? 1 : 0.7 }}
                      >
                        {line.productName} × {line.quantity}
                        {line.status === "cancelled" && "（已取消，不計入）"}
                        <Typography variant="caption" color="textSecondary" component="p">
                          {describeLine(line)}
                        </Typography>
                      </Box>
                    ))}
                  </TableCell>
                )}
                <TableCell>
                  {isPayment ? (
                    <StatusTag tone={isPaid ? "success" : "warning"}>
                      {isPaid ? "已付款" : "未付款"}
                    </StatusTag>
                  ) : (
                    amount
                  )}
                </TableCell>
                <TableCell>
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={isDisabled}
                    aria-label={`${isPaid ? "取消確認" : "確認收款"}：${member.nickname}`}
                    onClick={() => onPaymentChange(member.id, isPaid ? "unpaid" : "paid")}
                  >
                    {isPaid ? "取消確認" : "確認收款"}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
