import type { ReactNode } from "react";
import { Box } from "@mui/material";

/**
 * 標籤在上、輸入框在下；以 label 包住控制項建立關聯，內部控制項不需另外命名。
 * 內容為按鈕組時需設 `component="div"`，否則點擊文字會觸發第一顆按鈕。`isNote` 為點餐介面的備註樣式。
 */
export default function Field({
  label,
  component = "label",
  isNote = false,
  children,
}: {
  label: string;
  component?: "label" | "div";
  isNote?: boolean;
  children: ReactNode;
}) {
  return (
    <Box
      component={component}
      sx={{
        display: "grid",
        gap: "5px",
        mb: "13px",
        fontSize: 13,
        fontWeight: 600,
        minWidth: 0,
        alignContent: "start",
      }}
    >
      {isNote ? (
        <Box component="span" sx={{ fontSize: 14, color: "text.secondary", mb: "10px" }}>
          {label}
        </Box>
      ) : (
        label
      )}
      {children}
    </Box>
  );
}
