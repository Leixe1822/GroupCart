/**
 * 提示文字區塊（淺色底的小字說明）。
 */

import { Box, type BoxProps } from "@mui/material";
import { orderingColors } from "@/theme/orderingTokens";

export default function Notice({ sx, ...props }: BoxProps) {
  const styles = Array.isArray(sx) ? sx : [sx];

  return (
    <Box
      {...props}
      sx={[
        {
          fontSize: 12,
          color: "text.secondary",
          bgcolor: orderingColors.notice,
          px: "12px",
          py: "9px",
          borderRadius: "8px",
          my: "12px",
        },
        ...styles,
      ]}
    />
  );
}
