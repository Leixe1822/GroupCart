"use client";

/**
 * 訂單載入中、找不到或載入失敗時顯示的畫面。
 */

import { Alert, Box, Button, Typography } from "@mui/material";
import RouteButton from "@/components/route-button";
import { useDailyOrderStore } from "@/store/dailyOrderStore";

export default function OrderUnavailable({ id }: { id: string }) {
  const { error, fetchOrder } = useDailyOrderStore();

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", my: "28px" }}>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        訂單資訊
      </Typography>
      {error ? (
        <>
          <Alert severity="error" sx={{ mb: "15px" }}>
            {error}
          </Alert>
          <Box sx={{ display: "flex", gap: "12px" }}>
            <RouteButton href="/orders" variant="outlined">
              返回我的訂單
            </RouteButton>
            <Button variant="contained" onClick={() => void fetchOrder(id)}>
              重新載入
            </Button>
          </Box>
        </>
      ) : (
        <Typography role="status" color="textSecondary">
          載入訂單中……
        </Typography>
      )}
    </Box>
  );
}
