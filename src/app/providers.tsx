"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import designSystemTheme from "@/theme/theme";
import orderingTheme from "@/theme/orderingTheme";

/**
 * 將主題與樣式快取集中於客戶端邊界，讓頁面仍可由伺服器元件透過 children 傳入。
 * 樣式快取包在主題外層，以收集伺服器串流渲染期間產生的 MUI 樣式。
 */
export default function Providers({ children }: { children: ReactNode }) {
  // 品牌規範頁維持原主題，其餘頁面採用 V2.2 定稿主題，避免為了新版面改動既有 Design System。
  const isDesignSystemPage = usePathname().startsWith("/design-system");

  const theme = isDesignSystemPage ? designSystemTheme : orderingTheme;

  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
