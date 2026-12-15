/**
 * 商品的認購進度：進度條加一句文字說明。
 * 組合商品會多說明「已湊滿幾組、下一組還差幾件」，一般商品只顯示剩餘數量。
 */

import type { ReactNode } from "react";
import { Box, LinearProgress } from "@mui/material";

/** 產生進度說明文字。 */
function getProgressText(claimed: number, capacity: number, unitsPerBundle: number): string {
  if (claimed >= capacity) return "已認購完畢";

  // 一般商品：一組就是 1 件，不需要說明湊組
  if (unitsPerBundle <= 1) return `還剩 ${capacity - claimed} 件可認購。`;

  const fullBundles = Math.floor(claimed / unitsPerBundle);
  const remainder = claimed % unitsPerBundle;

  if (remainder === 0)
    return fullBundles === 0
      ? `每 ${unitsPerBundle} 件成一組，還沒有人認購。`
      : `已湊滿 ${fullBundles} 組，可以再開下一組。`;

  return `第 ${fullBundles + 1} 組還差 ${unitsPerBundle - remainder} 件就能成組。`;
}

export default function BundleProgress({
  claimed,
  capacity,
  label,
  mine = 0,
  unitsPerBundle = 1,
  children,
}: {
  claimed: number;
  capacity: number;
  label: string;
  /** 目前身分已認購的件數；0 代表不顯示。 */
  mine?: number;
  /** 每組件數；1 代表一般商品。 */
  unitsPerBundle?: number;
  children?: ReactNode;
}) {
  return (
    <>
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

      <Box component="p" sx={{ mt: "6px", mb: 0 }}>
        {getProgressText(claimed, capacity, unitsPerBundle)}
        {mine > 0 && `（其中 ${mine} 件是你的）`}
      </Box>
    </>
  );
}
