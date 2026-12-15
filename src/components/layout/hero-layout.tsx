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
  /** 兩套插畫各自保留定稿尺寸。 */
  illustrationMaxWidth: number;
  /** 桌面版上方留白（px）；首頁主視覺稍微往下移時使用。 */
  desktopTopSpacing?: number;
}

export default function HeroLayout({
  eyebrow,
  headline,
  description,
  caption,
  actions,
  illustration,
  illustrationMaxWidth,
  desktopTopSpacing = 22,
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
        minHeight: { md: 465 },
        pt: { xs: "28px", md: `${desktopTopSpacing}px` },
        pb: "28px",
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
        <Typography sx={{ fontSize: 17, maxWidth: 480 }}>{description}</Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            mt: "25px",
            mb: "12px",
            "& .MuiButton-root": { borderRadius: "30px" },
          }}
        >
          {actions}
        </Box>
        <Typography variant="caption" color="textSecondary" component="p">
          {caption}
        </Typography>
      </Box>
      <Box
        sx={{
          width: "100%",
          maxWidth: { xs: 480, md: illustrationMaxWidth },
          justifySelf: "center",
          minWidth: 0,
        }}
      >
        {illustration}
      </Box>
    </Box>
  );
}
