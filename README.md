# GroupCart — 智慧共享訂購平台

辦公室訂飲料、便當、下午茶時，用分享連結取代 LINE 接龍：同事自己點餐，系統自動彙整品項、計算金額、記錄付款。團購拼單是次要功能，放在獨立頁面。

> 目前為前端面試 MVP：資料存在瀏覽器（Mock API），沒有登入、後端、跨裝置同步與金流。

## 技術棧

| 類別 | 工具 | 用途 |
| --- | --- | --- |
| 框架 | Next.js 16（App Router）、React 19 | 路由、Server／Client Component |
| 語言 | TypeScript（strict） | 型別檢查 |
| UI | MUI 9、Emotion | 元件與主題樣式 |
| 狀態管理 | Zustand 5 | 訂單、團購與範本的全域狀態 |
| 資料驗證 | Zod 4 | 表單輸入與資料格式驗證 |
| 測試 | Vitest 5 | 商業邏輯與元件測試 |
| 程式碼品質 | ESLint 9、Prettier 3 | 語法檢查、自動排版 |
| 資料儲存 | localStorage（模擬） | 日常訂單與菜單範本 |

## 快速開始

```bash
npm install
npm run dev        # 開發伺服器 http://localhost:3000
```

| 指令 | 用途 |
| --- | --- |
| `npm run lint` | ESLint 檢查 |
| `npm run typecheck` | TypeScript 型別檢查 |
| `npm test` | 執行測試 |
| `npm run build` | 正式建置 |
| `npm run format` | Prettier 自動排版 |
| `npm run format:check` | 只檢查排版，不修改 |

## 主要功能

### 日常集體訂購（核心）

1. **建立訂單**：填寫店家與截止時間，用範本、貼上文字或手動建立菜單；客製化選項（甜度、冰量、加料）可設定單選／多選、必填與加價。
2. **分享點餐**：同事開啟連結，選擇品項與客製化，加入購物車後一次送出；截單前可修改或取消自己的明細。
3. **管理訂單**：發起人查看參與者明細、品項統計（相同品項＋選項自動合併）、標記付款，一鍵複製給店家的訂單文字。
4. **再次開單**：沿用舊訂單的店家與菜單，參與者與付款紀錄不複製。

### 團購拼單（次要）

- 組合商品拆分：多人分買一組商品，依件數分攤金額。
- 優惠試算：免運門檻、滿額折扣、運費依比例或平均分攤。
- 條件式參團：「單價低於 X 才買」，結算時自動排除條件未達成的訂單（計算邏輯已完成，尚無設定介面）。

## 路由

| 路由 | 頁面 |
| --- | --- |
| `/` | 首頁 |
| `/orders` | 我的訂單 |
| `/orders/create` | 選擇訂購模式 |
| `/orders/create/daily` | 建立日常訂單 |
| `/orders/[id]` | 點餐 |
| `/orders/manage` | 選擇要管理的訂單 |
| `/orders/[id]/manage` | 管理單筆訂單 |
| `/history` | 歷史紀錄 |
| `/groups` | 團購列表 |
| `/groups/create` | 建立團購 |
| `/groups/[id]` | 團購詳細 |
| `/groups/[id]/settlement` | 團購結算試算 |
| `/groups/calculator` | 優惠試算 |
| `/groups/split` | 組合商品拆分 |
| `/design-system` | 品牌視覺規範（不在導覽中） |

## 專案結構

```
src/
├── app/          # 路由頁面（預設為 Server Component）
├── components/   # UI 元件：home、orders、groups、layout、shared
├── lib/          # 商業邏輯：驗證、金額計算、彙整、結算（純函式）
├── services/     # Mock API：模擬延遲、讀寫資料
├── store/        # Zustand 狀態管理
├── types/        # 資料型別
├── mocks/        # 團購展示資料、內建菜單範本
├── theme/        # MUI 主題
└── tests/        # Vitest 測試
```

資料流：**元件 → Store → Mock API → lib 驗證 → 寫入 localStorage**。商業規則都放在 `lib/`，元件只負責畫面與互動。

## 設計重點

- **金額用「分」的整數儲存**：避免 `0.1 + 0.2` 的浮點數誤差，畫面顯示時再轉成「元」。
- **分攤用最大餘數法**：折扣與運費分給每個人後，加總一定等於總金額，不會差一塊錢。
- **明細保存價格快照**：菜單之後改價，已點的明細金額不受影響。
- **前後兩道驗證**：Zod 檢查格式，API 寫入前再檢查截止時間與權限。
- **防止重複送出**：Store 在請求進行中會拒絕新的寫入。

## 已知限制

- 日常訂單存在 localStorage，分享連結只能在同一瀏覽器開啟；用「模擬身分」切換體驗多人點餐。
- 團購資料存在記憶體，重新整理會重設。
- 菜單圖片辨識只是示範流程，沒有串接 AI／OCR。
- 付款只是狀態標記，沒有串接金流。

## 相關文件

- [開發進度](DEVELOPMENT_PROGRESS.md)：目前狀態、未完成事項、下一步
- [UI V2.2 版面規範](docs/UI_LAYOUT.md)：版面尺寸與樣板對照
- [視覺設計細節](docs/DESIGN_SYSTEM.md)：原始主題色票與動畫規格
- [AGENTS.md](AGENTS.md)、[CLAUDE.md](CLAUDE.md)：AI 開發規範
