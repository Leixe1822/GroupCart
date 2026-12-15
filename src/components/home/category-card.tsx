"use client";

/**
 * 首頁分類卡片：點擊後進入建立訂單，並預先選好分類。
 */

import Link from "next/link";
import { Box, ButtonBase } from "@mui/material";
import CategoryIcon from "@/components/orders/category-icon";
import { dailyCategories } from "@/lib/dailyOrderPresentation";
import { categoryBackgrounds } from "@/theme/orderingTokens";
import type { DailyCategory } from "@/types/dailyOrder";

export default function CategoryCard({ category }: { category: DailyCategory }) {
  return (
    <ButtonBase
      component={Link}
      href={`/orders/create/daily?category=${category}`}
      disableRipple
      sx={{
        height: 84,
        display: "grid",
        placeContent: "center",
        justifyItems: "center",
        gap: "3px",
        bgcolor: categoryBackgrounds[category],
        border: "1px solid #c8c3bb",
        borderRadius: "12px",
        color: "text.primary",
        fontSize: 15,
        fontWeight: 650,
        lineHeight: 1.55,
        "&:hover": { borderColor: "text.primary" },
        "&.Mui-focusVisible": { outline: (theme) => theme.brand.focusRing, outlineOffset: 2 },
      }}
    >
      <Box component="span" sx={{ fontSize: 25, display: "flex" }}>
        <CategoryIcon category={category} />
      </Box>
      {dailyCategories[category]}
    </ButtonBase>
  );
}
