"use client";

/**
 * 輸入訂單代碼或貼上分享連結，加入同事建立的訂單。
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Button, TextField, Typography } from "@mui/material";
import Panel from "@/components/shared/panel";
import { parseOrderCode } from "@/lib/orderLink";

export default function JoinOrderPanel() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  return (
    <Panel id="join-order" sx={{ my: "30px", scrollMarginTop: 16 }}>
      <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
        透過連結加入訂單
      </Typography>
      <Box
        component="form"
        sx={{ display: "flex", alignItems: "flex-start", gap: "12px" }}
        onSubmit={(event) => {
          event.preventDefault();
          const id = parseOrderCode(code);
          if (!id) {
            setError("請輸入有效訂單代碼或分享連結");

            return;
          }
          router.push(`/orders/${id}`);
        }}
      >
        <TextField
          value={code}
          placeholder="輸入訂單代碼或分享連結"
          error={Boolean(error)}
          helperText={error || undefined}
          onChange={(event) => {
            setCode(event.target.value);
            setError("");
          }}
          slotProps={{ htmlInput: { "aria-label": "訂單代碼或分享連結" } }}
        />
        <Button type="submit" variant="contained">
          加入
        </Button>
      </Box>
      <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: "8px" }}>
        目前為展示資料，只能開啟同一瀏覽器建立的訂單。
      </Typography>
    </Panel>
  );
}
