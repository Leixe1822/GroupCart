import type { ReactNode } from "react";
import { Box } from "@mui/material";
import { tagTones } from "@/theme/orderingTokens";

export default function StatusTag({ tone = "neutral", children }: { tone?: keyof typeof tagTones; children: ReactNode }) {
  return <Box component="span" sx={{ ...tagTones[tone], display: "inline-block", fontSize: 12, borderRadius: "20px", px: "9px", py: "4px", whiteSpace: "nowrap", flexShrink: 0 }}>
    {children}
  </Box>;
}
