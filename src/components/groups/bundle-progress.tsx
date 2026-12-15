/**
 * 組合商品的認購進度：以格子顯示已認購與剩餘件數。
 */

import type { ReactNode } from "react";
import { Box, LinearProgress } from "@mui/material";

/** 超過此數量改以進度條呈現，避免大量格子擠壓版面。 */
const MAX_VISIBLE_SLOTS = 24;

/** 以格子呈現組合商品的認購狀態；數值同時提供給輔助技術。children 顯示於格子與進度之間。 */
export default function BundleProgress({
  claimed,
  capacity,
  label,
  children,
}: {
  claimed: number;
  capacity: number;
  label: string;
  children?: ReactNode;
}) {
  return (
    <>
      {capacity <= MAX_VISIBLE_SLOTS && (
        <Box
          aria-hidden="true"
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(38px, 1fr))",
            gap: "6px",
            my: "15px",
          }}
        >
          {Array.from({ length: capacity }, (_, index) => (
            <Box
              key={index}
              sx={{
                borderRadius: "7px",
                textAlign: "center",
                py: "10px",
                bgcolor: index >= claimed ? "#eee" : (index + 1) % 3 === 0 ? "#ead0d9" : "#b9d9ed",
              }}
            >
              ▣
            </Box>
          ))}
        </Box>
      )}
      {children}
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: "15px" }}>
        <b>認購進度</b>
        <b>
          {claimed}/{capacity} 件
        </b>
      </Box>
      <LinearProgress
        variant="determinate"
        value={capacity > 0 ? Math.min(100, (claimed / capacity) * 100) : 0}
        aria-label={label}
        aria-valuetext={`已認購 ${claimed} 件，共 ${capacity} 件`}
      />
      <Box component="p" sx={{ mt: 0, mb: 0 }}>
        {claimed >= capacity ? "已認購完畢" : `還剩 ${capacity - claimed} 件等待認購。`}
      </Box>
    </>
  );
}
