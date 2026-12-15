/**
 * 結算金額卡片：商品金額、折扣、運費與每人應付明細。
 */

import type { ReactNode } from "react";
import {
  Box,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import Panel from "@/components/shared/panel";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import type { PaymentSummary } from "@/lib/groupSettlement";
import { orderingColors } from "@/theme/orderingTokens";

export function TotalCard({
  title,
  totalLabel,
  summary,
  children,
}: {
  title: string;
  totalLabel: string;
  summary: PaymentSummary;
  children?: ReactNode;
}) {
  return (
    <Box
      component="aside"
      aria-label={title}
      sx={{
        bgcolor: orderingColors.dark,
        color: "#fff",
        borderRadius: "14px",
        p: "20px",
        minWidth: 0,
      }}
    >
      <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
        {title}
      </Typography>
      <Typography sx={{ mb: "15px" }}>商品總額 {formatMoney(summary.productAmount)}</Typography>
      <Typography sx={{ mb: "15px" }}>滿額折扣 −{formatMoney(summary.discountAmount)}</Typography>
      <Typography>運費 {formatMoney(summary.shippingFee)}</Typography>
      <Box
        sx={{ borderTop: `1px solid ${orderingColors.darkLine}`, mt: "15px", pt: "8px" }}
        aria-live="polite"
      >
        <Typography variant="caption" component="p" sx={{ color: orderingColors.darkMuted }}>
          {totalLabel}
        </Typography>
        <Box sx={{ color: orderingColors.darkAmount, fontSize: 29, fontWeight: 750 }}>
          {formatMoney(summary.totalAmount)}
        </Box>
      </Box>
      {children}
    </Box>
  );
}

export function PaymentTable({
  summary,
  freeShippingThreshold,
  getMemberName,
}: {
  summary: PaymentSummary;
  freeShippingThreshold: number | null;
  getMemberName: (memberId: string) => string;
}) {
  const percentage = freeShippingThreshold
    ? Math.min(100, (summary.productAmount / freeShippingThreshold) * 100)
    : 100;

  return (
    <Panel sx={{ my: "30px" }}>
      {freeShippingThreshold !== null && (
        <>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b>免運進度</b>
            <Typography variant="caption" color="textSecondary">
              {summary.amountToFreeShipping > 0
                ? `還差 ${formatMoney(summary.amountToFreeShipping)}`
                : "已達免運門檻"}
            </Typography>
          </Box>
          <LinearProgress variant="determinate" value={percentage} aria-label="免運進度" />
        </>
      )}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {["團員", "商品", "折扣", "運費", "應付"].map((label) => (
                <TableCell key={label}>{label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {summary.payments.map((payment) => (
              <TableRow key={payment.memberId}>
                <TableCell>{getMemberName(payment.memberId)}</TableCell>
                <TableCell>{formatMoney(payment.productAmount)}</TableCell>
                <TableCell>−{formatMoney(payment.discount)}</TableCell>
                <TableCell>{formatMoney(payment.shipping)}</TableCell>
                <TableCell>{formatMoney(payment.amountDue)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Panel>
  );
}
