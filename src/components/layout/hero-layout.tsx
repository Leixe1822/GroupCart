/**
 * 主視覺共用版面：左邊文案與按鈕、右邊插畫，手機版改成上下排列。
 */

import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

interface HeroLayoutProps {
  eyebrow: string;
  headline: ReactNode;
  description: string;
  caption: string;
  actions: ReactNode;
  illustration: ReactNode;
}

/** 尺寸與文字預留行數共用，切換情境不因素材比例或文案長短改變區塊位置。 */
export default function HeroLayout({
  eyebrow,
  headline,
  description,
  caption,
  actions,
  illustration,
}: HeroLayoutProps) {
  return (
    <Box
      component="section"
      aria-labelledby="hero-title"
      sx={{
        display: "grid",
        alignItems: "center",
        minWidth: 0,
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "45% 55%" },
        minHeight: { md: 540 },
        py: "28px",
        rowGap: { xs: "24px", md: 0 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography color="primary" sx={{ fontWeight: 700 }}>
          {eyebrow}
        </Typography>
        <Typography
          id="hero-title"
          variant="h1"
          sx={{
            fontSize: { xs: 38, sm: 43, md: 56 },
            lineHeight: 1.13,
            letterSpacing: "-2px",
            my: "20px",
          }}
        >
          {headline}
        </Typography>
        <Typography
          data-hero-description
          sx={{
            fontSize: 17,
            lineHeight: 1.55,
            maxWidth: 480,
            minHeight: { xs: "4.65em", sm: "3.1em", md: "4.65em", lg: "3.1em" },
          }}
        >
          {description}
        </Typography>
        <Box
          data-hero-actions
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            mt: "25px",
            mb: "12px",
            "& .MuiButton-root": {
              borderRadius: "30px",
              height: 44,
              minHeight: 44,
              py: 0,
              minWidth: 106,
            },
          }}
        >
          {actions}
        </Box>
        <Typography
          data-hero-caption
          variant="caption"
          color="textSecondary"
          component="p"
          sx={{ fontSize: 12.5, minHeight: "23.25px" }}
        >
          {caption}
        </Typography>
      </Box>
      <Box
        data-hero-illustration
        sx={{
          width: "100%",
          maxWidth: { xs: 480, md: 580 },
          aspectRatio: "5 / 4",
          display: "grid",
          alignItems: "center",
          justifyItems: "center",
          "& > *": { width: "96%" },
          justifySelf: "center",
          minWidth: 0,
        }}
      >
        {illustration}
      </Box>
    </Box>
  );
}
