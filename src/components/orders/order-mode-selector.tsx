"use client";

/**
 * 建立訂單的模式選擇：日常集體訂購或團購拼單。
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Button, Typography } from "@mui/material";
import { orderingColors } from "@/theme/orderingTokens";
import type { DailyCategory } from "@/types/dailyOrder";

const options = [
  {
    value: "daily",
    title: "日常集體訂購",
    subtitle: "飲料、便當、下午茶、共同訂餐",
    description: "不需要成團門檻，截止後統一整理訂單。",
  },
  {
    value: "group-buy",
    title: "團購拼單",
    subtitle: "零食、生活用品、優惠商品",
    description: "可設定組數上限、免運門檻與滿額優惠。",
  },
];

export default function OrderModeSelector({ category = "other" }: { category?: DailyCategory }) {
  const [mode, setMode] = useState("daily");
  const router = useRouter();

  return (
    <Box sx={{ maxWidth: 640, mx: "auto", my: "28px" }}>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        建立新訂單
      </Typography>
      <Typography color="textSecondary" sx={{ mb: "15px" }}>
        選擇這次的訂購類型
      </Typography>
      <Box role="radiogroup" aria-label="訂購類型">
        {options.map((option) => {
          const isSelected = mode === option.value;

          return (
            <Box
              component="label"
              key={option.value}
              sx={{
                position: "relative",
                display: "block",
                mb: "10px",
                borderRadius: "12px",
                cursor: "pointer",
                // 邊框加粗時同步縮小內距，切換選項不會造成版面位移。
                p: isSelected ? "16px" : "17px",
                border: isSelected ? 2 : 1,
                borderColor: isSelected ? "primary.main" : "divider",
                bgcolor: isSelected ? orderingColors.choice : "background.paper",
                "&:focus-within": {
                  outline: `3px solid ${orderingColors.focus}`,
                  outlineOffset: 2,
                },
              }}
            >
              <Box
                component="input"
                type="radio"
                name="ordering-mode"
                value={option.value}
                checked={isSelected}
                aria-label={option.title}
                onChange={() => setMode(option.value)}
                sx={{ position: "absolute", opacity: 0, width: "1px", height: "1px" }}
              />
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                <b>{option.title}</b>
                <span aria-hidden="true">{isSelected ? "✓" : "○"}</span>
              </Box>
              <Typography variant="caption" color="textSecondary" component="p">
                {option.subtitle}
              </Typography>
              <Typography>{option.description}</Typography>
            </Box>
          );
        })}
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column-reverse", md: "row" },
          justifyContent: "space-between",
          gap: "12px",
          mt: "20px",
          "& .MuiButton-root": { minHeight: 44 },
        }}
      >
        <Button onClick={() => router.push("/")}>返回</Button>
        <Button
          variant="contained"
          onClick={() =>
            router.push(
              mode === "daily" ? `/orders/create/daily?category=${category}` : "/groups/create",
            )
          }
        >
          下一步：基本資料
        </Button>
      </Box>
    </Box>
  );
}
