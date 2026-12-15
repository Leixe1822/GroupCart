/**
 * 全站根版面：設定網頁標題與描述，包上主題 Providers、導覽列、主要內容區與頁尾。
 */

import type { Metadata } from "next";
import Box from "@mui/material/Box";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import PageContainer from "@/components/layout/page-container";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "GroupCart — 智慧共享訂購平台",
  description: "告別 LINE 接龍，建立日常訂單、分享連結、彙整品項與管理付款，也能探索團購。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant">
      <body>
        <Providers>
          <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
            <Box
              // 「跳至主要內容」連結：平常隱藏，鍵盤使用者按 Tab 時才出現
              component="a"
              href="#main-content"
              sx={{
                position: "absolute",
                top: 8,
                left: 16,
                zIndex: "tooltip",
                transform: "translateY(-200%)",
                bgcolor: "background.paper",
                p: 2,
                "&:focus": { transform: "translateY(0)" },
              }}
            >
              跳至主要內容
            </Box>
            <Navbar />
            <PageContainer
              component="main"
              id="main-content"
              tabIndex={-1}
              sx={{
                flexGrow: 1,
                pb: { xs: "30px", md: "48px" },
              }}
            >
              {children}
            </PageContainer>
            <Footer />
          </Box>
        </Providers>
      </body>
    </html>
  );
}
