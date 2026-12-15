/**
 * 區塊標題，右側可放「查看全部」等操作。
 */

import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

export default function SectionHeading({
  title,
  action,
  id,
}: {
  title: string;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        mb: "14px",
      }}
    >
      <Typography id={id} variant="h2">
        {title}
      </Typography>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}
