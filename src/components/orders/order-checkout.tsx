"use client";

/**
 * 點餐的確認步驟：列出購物車內容並填寫暱稱後送出。
 */

import { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import Field from "@/components/shared/field";
import ListRow from "@/components/shared/list-row";
import Panel from "@/components/shared/panel";
import { formatMoney } from "@/lib/dailyOrderPresentation";

export interface CartItemView {
  key: string;
  title: string;
  details: string;
  amount: number;
}

export default function OrderCheckout({
  items,
  initialNickname,
  isLoading,
  error,
  onBack,
  onConfirm,
}: {
  items: CartItemView[];
  initialNickname: string;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  onConfirm: (nickname: string) => void;
}) {
  const [nickname, setNickname] = useState(initialNickname);

  return (
    <Box sx={{ maxWidth: 760, mx: "auto", my: "28px" }}>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        確認我的訂單
      </Typography>
      <Panel>
        <Box
          component="form"
          onSubmit={(event) => {
            event.preventDefault();
            onConfirm(nickname);
          }}
        >
          <Field label="你的暱稱">
            <TextField
              required
              autoFocus
              value={nickname}
              placeholder="輸入姓名或暱稱"
              onChange={(event) => setNickname(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 40 } }}
            />
          </Field>
          {items.map((item) => (
            <ListRow isInline key={item.key} title={item.title} subtitle={item.details}>
              {formatMoney(item.amount)}
            </ListRow>
          ))}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              my: "18px",
            }}
          >
            <b>預估應付</b>
            <Box component="b" sx={{ fontSize: 20 }}>
              {formatMoney(items.reduce((sum, item) => sum + item.amount, 0))}
            </Box>
          </Box>
          {error && (
            <Alert severity="error" sx={{ mb: "14px" }}>
              {error}
            </Alert>
          )}
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
            <Button variant="outlined" disabled={isLoading} onClick={onBack}>
              返回菜單
            </Button>
            <Button type="submit" variant="contained" disabled={isLoading || !nickname.trim()}>
              {isLoading ? "送出中……" : "確認加入訂購"}
            </Button>
          </Box>
        </Box>
      </Panel>
    </Box>
  );
}
