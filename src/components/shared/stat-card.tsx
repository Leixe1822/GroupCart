/**
 * 統計數字卡片，例如參與人數、總金額、未收款金額。
 */

import { Box } from "@mui/material";

export default function StatCard({
  title,
  value,
  emphasized = false,
}: {
  title: string;
  value: string | number;
  emphasized?: boolean;
}) {
  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        p: "16px",
        border: 1,
        borderColor: "divider",
        borderRadius: "12px",
        minWidth: 0,
      }}
    >
      <Box sx={{ fontSize: 12.5, lineHeight: "23.25px", color: "text.secondary" }}>{title}</Box>
      <Box
        sx={{
          fontSize: 27,
          fontWeight: 700,
          mt: "5px",
          color: emphasized ? "primary.dark" : "text.primary",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Box>
    </Box>
  );
}
