# GroupCart — 智慧共享購物平台

目前僅建立專案基礎架構與頁面 placeholder，尚未實作團購商業邏輯。

## 開發與驗證

沿用目前已安裝套件，無須重新安裝或調整版本。

- `npm run dev`：啟動開發伺服器。
- `npm run lint`：執行 ESLint。
- `npm run typecheck`：先產生 Next.js 路由型別，再執行 TypeScript strict 檢查。
- `npm test`：以 Vitest 執行一次測試。
- `npm run build`：建立正式版本。
- `npm start`：啟動正式版本。

## 目錄用途

- `src/app`：App Router 頁面、Root Layout 與 Client Providers。
- `src/components`：共用 UI 元件。
- `src/store`：預留 Zustand 狀態管理。
- `src/types`：預留共用資料型別。
- `src/lib`：預留純函式、驗證與共用工具。
- `src/services`：預留資料存取介面，後續接入 Mock API / LocalStorage。
- `src/mocks`：預留模擬資料與 API 實作。
- `src/theme`：MUI 主題，目前使用預設值，尚未決定最終視覺設計。
- `src/tests`：Vitest 測試。

空目錄使用 `.gitkeep` 納入版本控制，不預先加入業務邏輯。

## 路由與元件邊界

提供 `/`、`/groups`、`/groups/create`、`/groups/[id]`、
`/groups/[id]/settlement`。動態路由目前僅顯示編號，不代表真實團購資料。

Layout 與頁面保留 Server Component；動態頁依 Next.js 16 規範等待 `params`。
Client Providers 集中管理 MUI ThemeProvider、CssBaseline 與
`@mui/material-nextjs/v16-appRouter` 樣式快取，支援伺服器串流樣式注入。
全域重設交由 CssBaseline 處理，不使用 Tailwind 或預設範本 CSS。

Vitest 使用 Node 環境與 React 伺服器渲染測試同步 placeholder 元件，
確認 TSX 與 `@/` 路徑別名正常。不涵蓋瀏覽器互動或非同步 Server Component；
後續若需要 DOM 測試，再評估相關工具。
