# GroupCart — 智慧共享訂購平台

GroupCart 以日常多人協作訂購與訂單管理為核心，協助公司飲料、便當、下午茶與朋友聚餐告別 LINE 接龍的資訊分散、遺漏、修改與人工統計。透過分享訂單連結整理訂購流程，不取代群組聊天。團購拼單是保留在獨立頁面的次要功能。

目前為前端面試 MVP，所有資料操作都是 Mock API。日常訂購可在同一瀏覽器切換三個模擬身分體驗，沒有跨裝置同步、登入、正式後端授權或第三方金流。

## 開發與測試

沿用 Next.js 16 App Router、React、TypeScript strict、MUI、Zustand、Zod 與 Vitest，未更換套件或版本。

- `npm run dev`：啟動開發伺服器。
- `npm run lint`：ESLint。
- `npm run typecheck`：產生路由型別並執行 TypeScript 檢查。
- `npm test`：執行 Vitest。
- `npm run build`：正式建置。
- `npm start`：啟動正式版本。

## 路由與實際功能

| 路由 | 功能與狀態 |
|---|---|
| `/` | 日常訂購 Hero、分類入口、自己的進行中訂單、流程、最近紀錄與次要團購入口 |
| `/orders/create` | 日常集體訂購／團購拼單雙模式選擇 |
| `/orders/create/daily` | 三步驟建立：基本資料、菜單設定、確認並建立；支援範本、批次貼上、圖片辨識示範與手動新增 |
| `/orders` | 我的訂單總覽、統計、搜尋與篩選、分享連結／代碼加入 |
| `/orders/[id]` | 依菜單選項點餐、購物車、暱稱確認、修改與取消本人明細 |
| `/orders/manage` | 選擇要管理的訂單 |
| `/orders/[id]/manage` | 參與者明細、品項統計、收款、複製／分享／匯出文字、截單、完成、取消及再次開單 |
| `/history` | 已截止、已完成與已取消紀錄，含管理／再次開單入口 |
| `/groups` | 原團購 Hero、商品名稱分類／搜尋、公開模擬團購與容量進度 |
| `/groups/create` | 三步驟建立模擬團購：多項組合商品、免運、滿額折扣與運費分攤 |
| `/groups/[id]` | 模擬加入、修改與取消認購，沿用容量與截止驗證 |
| `/groups/[id]/settlement` | 依目前認購試算折扣、運費與個人應付；不寫入正式結算 |
| `/groups/calculator` | 免運、滿額折扣與運費分攤試算 |
| `/groups/split` | 組合商品拆分與認購進度試算 |
| `/design-system` | 完整保留既有品牌規範與元件展示 |

分類篩選目前依團購商品名稱判別日用品、保養品、食品與其他，並非正式商品分類資料。團購 UI 僅提供無條件參團；既有條件式資料型別與驗證仍保留。

## 日常訂購操作

1. 選擇日常訂購模式並填寫基本資料，再以範本、批次貼上或手動方式新增菜單；共用客製化選項可套用整份菜單，也可逐品項調整。
2. 建立後進入管理頁，取得訂單代碼或複製分享連結。
3. 進入點餐頁，切換「模擬同事一／二」，選擇品項加入購物車，填寫暱稱後一次送出；截單前可修改或取消自己的明細。
4. 切回發起人管理，依商品、選項與備註彙整，標記付款，複製店家訂單並截止訂購。
5. 從我的訂單或歷史頁再次開單，指定新的截止時間；只保留菜單及活動資訊，不複製參與者、付款與明細。

私人訂單列表預設為空，不放示範訂單。首頁插畫中的同事、價格與訂單卡片只是裝飾。團購頁與團購紀錄則明確標示既有虛構資料及測試身分。

## 目錄與資料流

- `src/app`：Server Component 路由與共用版面；動態頁等待 `params`／`searchParams`。
- `src/components/home`：兩套 Hero、日常首頁與團購展示元件。
- `src/components/orders`：建立表單、菜單編輯、明細表單、管理與列表；互動由 Client Component 處理。
- `src/components/groups`：團購卡片、建立與參與介面。
- `src/components/layout`：導覽與 Footer，沿用 RWD 與 active state。
- `src/types/group.ts`：原有團購、商品、團員、認購、優惠及結算型別。
- `src/types/dailyOrder.ts`：日常活動、菜單、選項、參與者與明細快照，重用既有團員、數量與活動狀態。
- `src/lib`：Zod 驗證、截止／權限規則、金額與彙整，不把商業規則放入 UI。
- `src/services/mockRequest.ts`：兩種模式共用的模擬延遲與可重現失敗機制。
- `src/services/mockApi.ts`、`dailyOrderApi.ts`：資料讀寫及業務驗證。
- `src/store`：Zustand 非同步狀態、錯誤、忙碌與模擬身分。
- `src/mocks/groups.ts`：原團購展示資料；日常訂單沒有預置私人資料。
- `src/theme/orderingTheme.ts`、`orderingTokens.ts`：V2.2 頁面主題；`theme.ts` 只供 `/design-system` 使用。
- `src/components/shared`：跨頁共用的面板、欄位、清單列、選項控制與步驟版面。
- `src/lib/menuDraft.ts`、`menuImport.ts`、`groupSettlement.ts`：菜單草稿、匯入解析與團購結算。
- `src/tests`：原團購回歸測試、日常業務與元件測試。

`OrderingActivity` 以 `mode` 區分日常與團購；日常活動固定為私人分享，不進公開團購清單。既有團購 API 結構保持相容，未強制為團購資料新增日常菜單欄位。

## 驗證與金額規則

金額沿用新臺幣「分」的安全整數，表單顯示「元」。日期保存含時區 ISO 字串，顯示採台北時間；截止時間輸入採裝置當地時間，欄位有明確標示。

- 日常訂購沒有成團門檻、組數容量或折扣條件；團購仍沿用原容量與優惠資料驗證。
- 客製化群組支援單選、多選、必填、選填、預設值及額外費用，不硬編碼甜度或冰量。
- API 在模擬延遲後讀取最新資料，於寫入前檢查活動狀態與截止時間；數量必須為正整數，價格不可為負數。
- 加入時必須有暱稱；只可修改本人有效明細。只有發起人可以截單、變更付款、結束活動與再次開單。
- 明細保存品項名稱、基礎單價與選項加價快照。修改既有選項時保留原快照；新增選項使用當下菜單價格。尚未提供菜單調價介面。
- 不同品項、選項組合、備註或快照單價分開彙整。多選順序不影響分組。
- 修改或取消明細會將該參與者付款重設為未付款，讓發起人重新核對。
- API 寫入失敗不留下半筆資料，回傳物件與資料庫隔離。Store 拒絕重複提交；日常讀取會等待正在進行的操作，以支援快速路由切換。

工廠支援注入時鐘、延遲與儲存介面；`failNext()` 可重現指定操作失敗。日常歷史 API 依目前身分及有效截止狀態篩選，所有清單均由 API 資料推導。

## Mock API 與正式後端的差異

日常資料保存在此來源的 `localStorage`，鍵名為 `groupcart-daily-v1`，自訂菜單範本為 `groupcart-menu-templates-v1`，重新整理可恢復；不提供多分頁即時同步或跨裝置分享。每次重新載入的預設模擬身分為「我」，可再切換同事。團購沿用原記憶體 Mock API，重新整理會重設。

身分識別碼由前端模擬，權限檢查不是正式認證，也不保證資料機密性。清除瀏覽器資料會移除日常紀錄；尚無正式資料庫、備份、即時同步、金流或物流。付款僅為狀態標記。

菜單圖片辨識尚未串接 AI／OCR，目前只提供固定示範品項，不會上傳或辨識圖片。

尚未完成：正式後端、登入、跨裝置同步、金流、真實圖片辨識，以及將團購結算寫入紀錄。完整限制見 [開發進度](DEVELOPMENT_PROGRESS.md)。

## 視覺規範

版面依 `design-reference/GroupCart-UI-Prototype-V2.2.html` 定稿，尺寸、路由對照與刻意差異見 [UI V2.2 版面規範](docs/UI_LAYOUT.md)。

首頁使用 `public/images/daily-hero/`，插畫最大 620px，具整體浮動、星星與裝飾線動畫；團購頁使用 `public/images/hero/` 十個圖層，最大 500px。兩者皆支援減少動態效果，原圖未重繪。日常原圖仍有不透明米黃邊緣，屬素材限制。

## Design System（`/design-system`）

以下 Token、字體與元件設定只適用於 `/design-system`。V2.2 頁面使用 `orderingTheme.ts`，顏色、圓角與尺寸不同。

### Theme Token

所有品牌設定集中於 `src/theme/theme.ts`，頁面優先使用 `sx` 的語意 Token（例如 `bgcolor: "accent.main"`、`color: "primary.dark"`），需要複合樣式時透過 `useTheme()` 讀取。

| Token | 色碼／用途 |
|---|---|
| `palette.primary.main` | `#E94C35`，品牌識別與裝飾 |
| `palette.primary.dark` | `#B83222`，主要按鈕、文字連結與價格 |
| `palette.primary.contrastText` | `#171717`，番茄紅底專用文字色 |
| `palette.secondary.main` | `#75B9E3`，次要按鈕與優惠進度 |
| `palette.accent.main` | `#C5E3F5`，資訊區塊與主視覺 |
| `palette.background.default` | `#FFF9F0`，奶油白頁面背景 |
| `palette.background.paper` | `#FFFFFF`，商品卡片與表單 |
| `palette.text.primary`／`divider` | `#292929`，主要文字與邊框 |
| `palette.text.secondary` | `#666666`，輔助文字 |
| `palette.success.main` | `#276344`，成功 |
| `palette.warning.main` | `#805000`，警示 |
| `palette.error.main` | `#B42332`，錯誤 |
| `palette.info.main` | `#245D7D`，資訊與焦點外框 |
| `palette.action` | 懸停、選取、焦點、停用文字與停用背景；停用背景為 `#DDD8D0` |
| `brand.hardShadow` | 炭黑色、向右下偏移 4px 的硬陰影 |
| `brand.focusRing` | 3px 深天空藍焦點外框，另留 3px 間距 |

主要按鈕使用深番茄紅底與白字，懸停色為主題集中設定的 `#A12B1D`。品牌番茄紅不直接搭配白色小字，也不搭配一般炭黑小字。

### 字體、尺寸與互動

- 字體依序使用本機的 Noto Sans TC、PingFang TC、Microsoft JhengHei、系統無襯線字體；不在建置或執行時下載字體。未安裝 Noto Sans TC 的裝置會使用備援字體，尚未隨專案附帶字型檔。
- `h1` 至 `h6` 使用 800 字重；`h1`、`h2` 以流動字級適應窄螢幕。內文行高為 1.8／1.7，輔助文字為 13px。視覺字級與 HTML 標題層級分開設定，避免預覽產生多個一級標題。
- 價格使用 `h3` 或 `h4`、`primary.dark` 與等寬數字，單位保留內文字級。
- 全站容器使用 MUI `lg` 最大寬度（1200px），手機左右各 16px，`sm` 以上各 32px；展示網格從單欄開始，使用 MUI Breakpoints 切換。
- 卡片圓角為 16px，按鈕採膠囊形；按鈕、圖示按鈕與導覽連結至少有 44px 高的觸控範圍。
- 滑鼠懸停使用輕量色彩與陰影轉換；`prefers-reduced-motion` 會關閉動畫與轉場，載入狀態仍有文字提示。

### 共用元件設定

透過 Theme 的 `defaultProps` 與 `styleOverrides` 統一設定，沒有為 MUI 元件額外建立包裝元件。

| 元件 | 共用設定 |
|---|---|
| Button、IconButton | 膠囊按鈕、觸控範圍、懸停、鍵盤焦點、停用狀態；主要按鈕使用可讀的深紅白字 |
| Card、Paper | 白色表面、圓角與外框；Card 使用硬陰影，Paper 預設無陰影 |
| Chip | 粗體、狀態文字、圖示與邊框；可點擊標籤保留觸控高度 |
| TextField、OutlinedInput | 預設滿寬、白色背景、標籤、錯誤邊框、焦點外框與停用背景 |
| LinearProgress | 天空藍填色、淺藍軌道、無邊框與陰影的純色膠囊形，數值更新使用 350ms 過渡；展示頁另提供數字及可存取名稱 |
| Dialog | 深色邊框、硬陰影、適應窄螢幕寬度，保留 MUI 焦點管理與 Escape 關閉行為 |
| Alert | 白色外框樣式、狀態圖示與繁體中文說明 |
| Tooltip、Divider | 深色提示框與分隔線 |


## 原團購動畫與素材限制

### 動畫規格

| 圖層 | 動畫 | 週期／延遲 |
|---|---|---|
| background | 靜止 | 無 |
| group-card | 上下浮動 4px | 5 秒／0 秒 |
| milk | 左右旋轉 3 度 | 6.8 秒／-1.4 秒 |
| snack | 上下浮動 5px | 5.8 秒／-2.1 秒 |
| saving-badge | 旋轉 2 度、縮放至 1.025 | 7.4 秒／-0.8 秒 |
| shopping-bag | 左右搖晃 1.5 度 | 8 秒／-3 秒 |
| tomato | 間歇彈跳，最高 4px | 6.4 秒／-2.5 秒 |
| members | 上下浮動 3px | 7 秒／-1.8 秒 |
| sparkles | 透明度在 0.6 至 1 間緩慢變化 | 5.4 秒／-0.6 秒 |
| shadow | 配合主卡片縮放至 0.96、透明度至 0.85 | 5 秒／0 秒 |

只改變 transform 與 opacity，不改變版面尺寸。減少動態效果時關閉全部動畫，保留外層構圖與自然靜止姿勢。沒有新增動畫套件。

### 素材檢查與限制

已讀取全部十一張圖片並檢查尺寸、Alpha 通道及非透明範圍。十個圖層都有透明背景，`original.png` 的 Alpha 全為不透明。素材保留各自的裁切比例，沒有為了定位而拉伸圖片。

背景、陰影及部分物件邊緣可見零星彩色殘邊、雜點或淺色邊緣；部分非透明內容接近檔案邊界。這些是原素材的去背殘留，直接裁切或統一清除低透明度像素可能損傷細線與柔邊，因此目前保留原檔，尚未做像素精修。若需乾淨的近距離展示，仍需要更完整的透明素材或逐張精修。

圖層素材與原稿並非完全相同的裁切與形狀，例如背景形狀、成員卡片傾角及星星排列有差異；本次依原稿的相對關係定位，不重新繪圖補齊。素材在移動時的交疊、去背殘邊及小螢幕可讀性仍需實機確認。


## 本次驗證紀錄

實際驗證結果、瀏覽器比對範圍與未完成項目記錄於 `DEVELOPMENT_PROGRESS.md`。
