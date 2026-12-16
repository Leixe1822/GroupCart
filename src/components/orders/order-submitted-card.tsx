/**
 * 送出訂購後的確認卡：讓參與者一眼確認已完成，以及要付多少、付給誰。
 */

import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import { Box } from "@mui/material";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import { tagTones } from "@/theme/orderingTokens";

export default function OrderSubmittedCard({
  amount,
  hostName,
  editableUntil,
}: {
  amount: number;
  hostName: string;
  /** 可修改的期限文字；截單後不傳，避免顯示已失效的說明。 */
  editableUntil?: string;
}) {
  return (
    <Box sx={{ ...tagTones.success, borderRadius: "10px", p: "16px", mb: "10px" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700 }}>
        <CheckCircleRounded aria-hidden="true" />
        已送出訂購
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", columnGap: "24px", mt: "8px" }}>
        <span>
          應付金額 <b>{formatMoney(amount)}</b>
        </span>
        <span>
          收款人 <b>{hostName}</b>
        </span>
      </Box>
      {editableUntil && (
        <Box component="p" sx={{ m: "8px 0 0", fontSize: 13 }}>
          {editableUntil} 前都可以修改或取消
        </Box>
      )}
    </Box>
  );
}
