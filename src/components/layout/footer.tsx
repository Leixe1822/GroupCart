/**
 * 全站頁尾。
 */

import { Box } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{ textAlign: "center", fontSize: 12, color: "text.secondary", p: "20px" }}
    >
      GroupCart＊ · 模擬資料展示，非正式多人服務
    </Box>
  );
}
