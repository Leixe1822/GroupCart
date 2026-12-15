"use client";

/**
 * 全站導覽列：品牌名稱與四個主要入口，目前頁面會加上底線。
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Button } from "@mui/material";
import PageContainer from "./page-container";
import { isNavigationActive, navigationItems } from "./navigation";

/** 依 V2.2 定稿，手機同樣直接列出四個入口並換行，不收合成選單。 */
export default function Navbar() {
  const pathname = usePathname();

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
            display: "flex",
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
                      }),
                }}
              >
                {label}
              </Button>
            );
          })}
        </Box>
      </PageContainer>
    </Box>
  );
}
