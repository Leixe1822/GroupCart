"use client";

/**
 * 訂單工作台版面：左側功能選單（總覽、建立、歷史、管理、試算、拆分）＋右側內容。
 */

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, ButtonBase } from "@mui/material";
import { orderingColors } from "@/theme/orderingTokens";

const workspaceItems = [
  { href: "/orders", label: "總覽" },
  { href: "/orders/create", label: "建立訂單" },
  { href: "/history", label: "歷史紀錄" },
  { href: "/orders/manage", label: "訂單管理" },
  { href: "/groups/calculator", label: "優惠試算" },
  { href: "/groups/split", label: "組合拆分" },
];

/** 單筆訂單的管理頁也歸屬「訂單管理」。 */
function isWorkspaceItemActive(pathname: string, href: string): boolean {
  return pathname === href || (href === "/orders/manage" && pathname.endsWith("/manage"));
}

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <Box
      sx={{
        maxWidth: 1100,
        mx: "auto",
        mt: "26px",
        display: "grid",
        gap: "22px",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "188px minmax(0, 1fr)" },
      }}
    >
      <Box
        component="nav"
        aria-label="工作台"
        sx={{
          bgcolor: orderingColors.sidebar,
          border: 1,
          borderColor: "divider",
          borderRadius: "14px",
          height: "max-content",
          minWidth: 0,
          display: { xs: "flex", md: "block" },
          gap: "4px",
          overflowX: "auto",
          p: { xs: "6px", md: "16px" },
        }}
      >
        {workspaceItems.map(({ href, label }) => {
          const isActive = isWorkspaceItemActive(pathname, href);

          return (
            <ButtonBase
              key={href}
              component={Link}
              href={href}
              disableRipple
              aria-current={isActive ? "page" : undefined}
              sx={{
                display: "block",
                width: { xs: "auto", md: "100%" },
                flexShrink: 0,
                textAlign: "left",
                whiteSpace: "nowrap",
                p: "10px",
                my: "3px",
                borderRadius: "8px",
                fontSize: 15,
                lineHeight: 1.55,
                color: isActive ? "primary.dark" : "text.primary",
                fontWeight: isActive ? 700 : 400,
                bgcolor: isActive ? "background.paper" : "transparent",
                "&:hover": { bgcolor: "background.paper" },
                "&.Mui-focusVisible": {
                  outline: `3px solid ${orderingColors.focus}`,
                  outlineOffset: -3,
                },
              }}
            >
              {label}
            </ButtonBase>
          );
        })}
      </Box>
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
