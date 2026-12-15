@AGENTS.md

# GroupCart — Claude Code 專案規範

上方匯入的 `AGENTS.md` 是語言、程式碼品質、Next.js 版本與素材保護的共同規範；本檔只補充 UI V2.2 定稿與接續開發的規則，不重複抄寫。兩份文件若有衝突，以使用者最新需求為準，並在 `DEVELOPMENT_PROGRESS.md` 記錄後同步修正。

## 產品定位

- GroupCart 是多人協作訂購與訂單管理平台，核心是取代 LINE 接龍與人工統計：辦公室飲料、便當、午餐、下午茶與朋友訂餐。
- 發起人建立訂單後分享連結，參與者自行選擇商品、客製化與數量，系統彙整訂單、金額與付款紀錄。
- 團購拼單是次要但必須完整保留的功能。不得把產品改成以優惠探索或成團門檻為核心的購物平台，也不得把團購規則強制套用到日常訂購。

## UI 定稿來源

- 唯一的版面依據是 `design-reference/GroupCart-UI-Prototype-V2.2.html`，不使用 V2 或 V2.1。
- 樣板內含約 2.3 MB 的 Base64 圖片，真正的 CSS／HTML／JavaScript 只有約 38 KB。閱讀前先用程式移除 `data:image/...;base64,...` 字串。
- 樣板函式與正式路由、元件的對照，以及刻意保留的差異，見 `docs/UI_LAYOUT.md`。
- 不得擅自重新設計已定稿頁面，不得用整頁截圖或 iframe 代替，不得把樣板內的姓名、金額與數量寫死在正式頁面。
- 不得重新繪製插畫。日常 Hero 使用 `public/images/daily-hero/`，團購 Hero 使用 `public/images/hero/` 十個圖層；樣板中的團購截圖不可取代正式動畫素材。

## 主題分工

- `src/theme/theme.ts` 是既有 Design System，僅供 `/design-system` 呈現，保持不變。
- `src/theme/orderingTheme.ts` 是 V2.2 頁面主題，`src/theme/orderingTokens.ts` 是其色票與尺寸。`src/app/providers.tsx` 依路徑選擇主題。
- V2.2 主題的斷點為 `sm` 441px、`md` 801px，對應樣板的 440px／800px media query，與 MUI 預設值不同。
- 樣式差異優先放在 `orderingTheme` 的元件設定或頁面 `sx`，不要為單一頁面修改既有 theme。

## 技術與架構

Next.js 16 App Router、React 19、TypeScript strict、MUI 9、Zustand、Zod、Vitest。不更換技術棧、不安裝新套件、不調整版本。

| 目錄             | 職責                                                          |
| ---------------- | ------------------------------------------------------------- |
| `src/app`        | 路由；預設為 Server Component                                 |
| `src/components` | 呈現與互動；`shared` 為跨頁共用元件                           |
| `src/lib`        | 驗證、金額、彙整、菜單草稿、匯入與結算等純函式                |
| `src/store`      | Zustand 狀態與請求鎖                                          |
| `src/services`   | Mock API；日常訂單與菜單範本存於 localStorage，團購存於記憶體 |
| `src/mocks`      | 團購展示資料與內建菜單範本                                    |
| `src/types`      | 資料型別；金額一律為新臺幣「分」的整數                        |

優先重用現有元件與業務邏輯。客製化選項一律使用通用的 `OptionGroup`／`OptionValue`，不得硬編碼甜度或冰量。

## 工作方式

- 開始前先看 `git status`、`git diff` 與 `DEVELOPMENT_PROGRESS.md`，不覆蓋使用者未提交的修改。
- 不執行 `git reset --hard`、`git clean`，不自行 commit 或 push。
- 每次修改後執行相關測試；階段完成時執行 `npm run lint`、`npm run typecheck`、`npm test`、`npm run build`，不得關閉規則或刪除測試掩蓋錯誤。
- UI 修改必須以瀏覽器在相同 viewport 比對樣板與實際頁面（1440×900、1280×800、768×1024、390×844）。無法比對時如實說明，不得以 Build 成功宣稱視覺完成。
- 開發進度、未完成事項與已知限制如實寫入 `DEVELOPMENT_PROGRESS.md`。
- AI 菜單辨識、登入、跨裝置同步、金流與後端權限都尚未存在；介面必須標示為示範，API Key 不得寫入前端。
