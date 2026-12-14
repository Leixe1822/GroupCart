import type { Metadata } from "next";
import Link from "next/link";
import Container from "@mui/material/Container";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "GroupCart — 智慧共享購物平台",
  description: "透過商品共享拆分、動態優惠計算、條件式參團及結算，降低購物成本與浪費。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant">
      <body>
        <Providers>
          <Container maxWidth="md" sx={{ py: 4 }}>
            <header>
              <nav aria-label="主要導覽">
                <Link href="/">首頁</Link>{" · "}
                <Link href="/groups">團購列表</Link>{" · "}
                <Link href="/groups/create">建立團購</Link>
              </nav>
            </header>
            <main>{children}</main>
          </Container>
        </Providers>
      </body>
    </html>
  );
}
