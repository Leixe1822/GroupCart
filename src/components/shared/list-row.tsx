import type { ReactNode } from "react";
import { Box } from "@mui/material";
import { orderingColors } from "@/theme/orderingTokens";

/** 清單列。手機寬度不足時，尾端的狀態、金額與操作換到下一行，避免標題被擠成直排；尾端只有金額等短文字時以 `isInline` 維持同一行。 */
export default function ListRow({
  icon,
  title,
  subtitle,
  isInline = false,
  children,
}: {
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  isInline?: boolean;
  children?: ReactNode;
}) {
  return (
    <Box
      component="article"
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: { xs: isInline ? "nowrap" : "wrap", sm: "nowrap" },
        gap: "12px",
        py: "12px",
        borderBottom: 1,
        borderColor: "divider",
        "&:last-child": { borderBottom: 0 },
      }}
    >
      {icon && (
        <Box
          aria-hidden="true"
          sx={{
            width: 48,
            height: 48,
            borderRadius: "10px",
            bgcolor: orderingColors.iconTile,
            display: "grid",
            placeItems: "center",
            fontSize: 25,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ fontWeight: 700 }}>{title}</Box>
        {subtitle && (
          <Box sx={{ fontSize: 12.5, lineHeight: "23.25px", color: "text.secondary" }}>
            {subtitle}
          </Box>
        )}
      </Box>
      {children && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            flexWrap: { xs: "wrap", sm: "nowrap" },
            gap: "12px",
            rowGap: "8px",
            flexShrink: 0,
            width: { xs: isInline ? "auto" : "100%", sm: "auto" },
          }}
        >
          {children}
        </Box>
      )}
    </Box>
  );
}
