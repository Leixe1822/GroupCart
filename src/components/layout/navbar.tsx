"use client";

/**
 * 全站導覽列：品牌名稱與四個主要入口，目前頁面會加上底線。
 */

import { useState } from "react";
import MenuRounded from "@mui/icons-material/MenuRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Button, Drawer, IconButton } from "@mui/material";
import PageContainer from "./page-container";
import {
  isNavigationActive,
  navigationItems,
  mobileNavigationItems,
  workspaceItems,
} from "./navigation";

/** 桌面保留 V2.2 導覽，手機以右側 Drawer 呈現相同路由入口。 */
export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const drawerItems = [
    ...mobileNavigationItems,
    ...workspaceItems.filter(
      ({ href }) =>
        href !== "/orders/create" && !mobileNavigationItems.some((item) => item.href === href),
    ),
  ];

  return (
    <Box component="header" sx={{ bgcolor: "background.default" }}>
      <PageContainer
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: { xs: "wrap", md: "nowrap" },
          gap: "20px",
          height: { md: 72 },
          py: { xs: "14px", md: 0 },
        }}
      >
        <Box
          sx={{
            "& a": {
              color: "primary.dark",
              textDecoration: "none",
              fontSize: 27,
              fontWeight: 800,
              lineHeight: 1.55,
            },
          }}
        >
          <Link href="/" aria-label="GroupCart 首頁">
            GroupCart<span aria-hidden="true">＊</span>
          </Link>
        </Box>
        <Box
          component="nav"
          aria-label="主要導覽"
          sx={{
            display: { xs: "none", md: "flex" },
            alignItems: "center",
            flexWrap: "wrap",
            gap: { xs: "15px", md: "24px" },
            fontSize: { xs: 13, md: 15 },
          }}
        >
          {navigationItems.map(({ href, label }) => {
            const isActive = isNavigationActive(pathname, href);
            const isPrimary = href === "/orders/create";

            return (
              <Button
                key={href}
                component={Link}
                href={href}
                variant={isPrimary ? "contained" : "text"}
                aria-current={isActive ? "page" : undefined}
                sx={{
                  fontSize: "inherit",
                  boxShadow: "none",
                  minWidth: 0,
                  ...(isPrimary
                    ? { borderRadius: "30px", px: "17px" }
                    : {
                        px: 0,
                        py: "6px",
                        minHeight: 0,
                        borderRadius: 0,
                        color: "primary.dark",
                        borderBottom: "2px solid",
                        borderColor: isActive ? "primary.dark" : "transparent",
                        "&:hover": { borderColor: isActive ? "primary.dark" : "divider" },
                      }),
                }}
              >
                {label}
              </Button>
            );
          })}
        </Box>
        <IconButton
          aria-label="開啟導覽選單"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen(true)}
          sx={{ display: { xs: "inline-flex", md: "none" }, minWidth: 44, minHeight: 44 }}
        >
          <MenuRounded />
        </IconButton>
        <Drawer
          anchor="right"
          open={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          sx={{ display: { xs: "block", md: "none" } }}
        >
          <Box
            id="mobile-navigation"
            component="nav"
            aria-label="手機導覽"
            sx={{
              width: 280,
              maxWidth: "85vw",
              p: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <IconButton
              aria-label="關閉導覽選單"
              onClick={() => setIsMenuOpen(false)}
              sx={{ alignSelf: "flex-end", minWidth: 44, minHeight: 44 }}
            >
              <CloseRounded />
            </IconButton>
            {drawerItems.map(({ href, label }) => (
              <Button
                key={href}
                component={Link}
                href={href}
                aria-current={
                  isNavigationActive(pathname, href) &&
                  !(href === "/orders" && pathname === "/history")
                    ? "page"
                    : undefined
                }
                onClick={() => setIsMenuOpen(false)}
                sx={{
                  justifyContent: "flex-start",
                  minHeight: 44,
                  "&:hover": { textDecoration: "none" },
                }}
              >
                {label}
              </Button>
            ))}
            <Button
              component={Link}
              href="/orders/create"
              variant="contained"
              onClick={() => setIsMenuOpen(false)}
              sx={{ mt: "12px", minHeight: 44 }}
            >
              建立訂單
            </Button>
          </Box>
        </Drawer>
      </PageContainer>
    </Box>
  );
}
