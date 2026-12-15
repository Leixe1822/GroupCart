/**
 * 首頁功能介紹卡片：圖示、標題與說明。
 */

import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import Panel from "@/components/shared/panel";

export default function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Panel sx={{ p: "13px", textAlign: "center", minHeight: { xs: 90, md: 100 } }}>
      <Box sx={{ color: "primary.dark", height: 25, "& svg": { fontSize: 24 } }}>{icon}</Box>
      <Typography component="h3" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ mt: "4px" }}>
        {description}
      </Typography>
    </Panel>
  );
}
