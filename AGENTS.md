<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## 語言規範

- 所有 AI 開發回覆及說明皆使用繁體中文（台灣用語）。
- 所有自行撰寫的 Markdown 文件（`.md`）皆使用繁體中文。
- 所有程式碼註釋皆使用繁體中文。
- 所有 JSDoc 說明皆使用繁體中文。
- 測試案例的 `describe`、`it`、`test` 描述使用繁體中文。
- 使用者介面的文字、提示訊息及錯誤訊息使用繁體中文。
- 變數、函式、元件、型別、介面、檔案名稱及資料夾名稱維持英文命名。
- Git Commit Message 維持英文 Conventional Commits 格式。
- 技術專有名詞可保留英文，不需強制翻譯。
- 禁止使用簡體中文及不符合台灣習慣的用語。
- 未來新增或修改的 Markdown 文件、程式碼註釋及開發說明，統一使用繁體中文（台灣用語），不得產生中英文雙語版本或重複翻譯內容；既有英文說明應直接以繁體中文取代。

## 程式碼可讀性與可維護性

本專案為前端工程師面試 MVP，應讓開發者能清楚理解、維護並說明設計。後續所有階段遵循 Clean Code、KISS、DRY、YAGNI 與 SRP，但不為形式建立不必要的架構。

### 命名與邏輯

- 變數、函式、元件與型別使用明確且一致的英文命名，避免無意義縮寫或過短名稱；布林值優先以 `is`、`has`、`can`、`should` 開頭。
- 函式名稱表達實際操作，每個函式負責明確任務；避免過長函式、深層巢狀與多層三元運算子。
- 使用 early return 及具語意的條件變數降低複雜度；優先採用直觀寫法，不為減少行數犧牲可讀性。
- 具有業務意義的固定數值使用具名常數；展示資料本身的價格、數量不必逐一抽成常數。
- 展開複雜物件與長運算式，以清楚的排版呈現資料流向；避免不必要的重複，也不為尚未出現的需求建立工具或設計模式。

### 架構與型別

- UI 負責呈現與互動，Zustand 負責狀態管理，Mock API 負責資料操作，`lib` 負責驗證、業務邏輯與計算，`types` 負責資料型別。
- 不將所有邏輯集中於單一檔案；僅在職責確實不同或存在重複需求時拆分，不新增無實際用途的架構層。
- 維持 TypeScript strict mode，不使用 `any`，避免不必要的型別斷言及非空斷言。
- 型別保持清楚直觀，在函式邊界與重要業務邏輯提供適當型別，不使用不必要的複雜泛型或型別技巧。
- 正確區分 Server Component 與 Client Component；不重複儲存可推導的狀態，不加入不必要的 `useEffect`、`useMemo`、`useCallback`，不進行缺乏實際需求的提前最佳化。

### 排版與檔案說明

- 每個檔案開頭用一段 `/** ... */` 說明用途；匯出的函式、元件與重要邏輯加上中文註解。
- import、常數、hooks、衍生資料、事件處理與 `return` 之間空一行分段。
- 完成修改後執行 `npm run format`（Prettier，每行最多 100 字元），不手動調整縮排。
- 一行只做一件事；複合條件拆成具名的布林變數（例如 `isMissingRequired`）。
- 未使用的檔案、元件與素材直接移除；設計參考圖放在 `design-reference/`，不放進 `public/`。

### 註釋、測試與修改範圍

- 註釋遵循上方語言規範，說明重要規則、設計原因、資料流向及邊界條件，不逐行重述程式碼；修改行為時同步更新註釋與文件。
- 修正邏輯問題前，先加入可重現問題的測試，再修改實作；補上相關正常、異常及邊界情境，維持既有功能。
- 不停用 ESLint、型別檢查或測試來迴避問題；依任務執行 lint、typecheck、test 及 build。
- 僅進行與任務相關的修改，不任意更動 UI、套件版本或進行大規模重構，不提前開發功能，不自動執行 Commit 或 Push。

## 產品方向與素材保護

- 日常多人協作訂購與訂單管理是產品核心，優先處理 LINE 接龍的資訊分散、遺漏、修改、彙整、金額與收款管理痛點。
- 團購拼單是次要功能，保留在 `/groups` 與原有建立、詳細、結算路由；不得讓團購優惠成為日常訂購的必要門檻。
- 首頁使用飲料與便當 Hero，團購頁保留原購物袋 Hero 及十個圖層動畫；兩套素材不得互相覆蓋、重新生成或任意重繪。
- 頁面版面以 `design-reference/GroupCart-UI-Prototype-V2.2.html` 為唯一依據，對照與差異見 `docs/UI_LAYOUT.md`；頁面主題使用 `src/theme/orderingTheme.ts`，`src/theme/theme.ts` 僅供 `/design-system`。
- 日常 Hero 插畫母版為 `design-reference/daily-hero/hero-reference.png`，比例與座標依 `layout.json`；遮擋素材不得大幅獨立移動。
- 不得任意修改 `/design-system`、既有 theme、design tokens 與元件樣式。
- 優先重用既有型別、截止判斷、Zod、Mock API 延遲與錯誤處理、Zustand 及共用元件。兩種情境保留不同商業規則，不複製整套團購模型。
- Mock API 身分切換、瀏覽器儲存及付款標記皆為展示功能，不得宣稱為真實多人後端、正式授權或金流。
