# UI V2.2 版面規範

版面依據為 `design-reference/GroupCart-UI-Prototype-V2.2.html`；首頁與團購 Hero 依 2026-12-16 使用者最新要求統一尺寸，以下共用 Hero 規格優先於樣板的兩套插畫尺寸。本文件記錄樣板與正式程式的對照、主要尺寸，以及刻意保留的差異。先前 V2 以前的尺寸（500px Hero、硬陰影卡片、漢堡選單等）已不適用。

## 樣板函式與正式路由對照

| 樣板函式 | 正式路由 | 主要元件 |
| --- | --- | --- |
| `home`、`hero` | `/` | `daily-hero-section`、`category-card`、`home-orders`、`feature-card` |
| `groups`、`hero` | `/groups` | `hero-section`、`featured-groups`、`group-card` |
| `choose` | `/orders/create` | `order-mode-selector` |
| `start`、`wizard`、`basic` | `/orders/create/daily`、`/groups/create` | `wizard-layout`、`create-order-form`、`create-group-form` |
| `menuSettings`、`dailyOpt` | `/orders/create/daily` 第二步 | `menu-settings`、`menu-editor`、`option-group-editor`、`option-controls` |
| `openImport`、`importText`、`openScan`、`template` | 同上的對話框 | `menu-import-dialog`、`menu-template-dialog` |
| `ruleEditor` | `/groups/create` 第三步 | `discount-rule-fields` |
| `join`、`dailyJoin`、`dailyAdd`、`addCart` | `/orders/[id]` | `order-detail`、`order-menu-form` |
| `checkout` | `/orders/[id]` 的確認畫面 | `order-checkout` |
| `shell`、`side` | 工作台各頁 | `workspace-shell` |
| `dashboard` | `/orders` | `order-list`、`order-rows`、`my-groups`、`join-order-panel` |
| `history` | `/history` | `order-list`（歷史模式） |
| `manage` | `/orders/manage`（選擇訂單）、`/orders/[id]/manage` | `hosted-orders`、`order-management`、`order-dashboard` |
| `calc`、`alloc` | `/groups/calculator` | `discount-calculator`、`payment-summary`、`lib/groupSettlement` |
| `splitPage` | `/groups/split` | `bundle-split`、`bundle-progress` |
| `legacyGroups`、`menuEditor` | 未移植 | 樣板保留的舊版選項編輯器；依需求改用新版共用群組介面 |

`/groups/[id]`、`/groups/[id]/settlement` 在樣板中沒有對應頁面，沿用相同元件與間距。

## 主題與斷點

- `orderingTokens.ts` 存放色票，`orderingTheme.ts` 設定 MUI 元件；`/design-system` 仍使用原本的 `theme.ts`。
- 斷點 `sm` 441px、`md` 801px，對應樣板的 440px／800px media query。
- MUI 9 的 `Typography` 不接受 `color="text.secondary"`，會退回黑色；請使用 `color="textSecondary"`，或在 `sx` 內使用 `color: "text.secondary"`。
- `Panel` 以 CSS 變數 `--panel-padding` 切換內距，呼叫端可直接以 `p`、`px`、`py` 覆寫。

## 主要尺寸

| 項目 | 設定 |
| --- | --- |
| 內容寬度 | 外框 1200px；左右內距桌面 24px、800px 以下 18px |
| 頁面寬度 | 工作台 1100px、建立流程 1000px、點餐 900px、確認 760px、模式選擇 640px |
| 內文 | 15px、行高 1.55；小字 12.5px |
| 標題 | h1 29px、h2 22px、h3 16px |
| 共用 Hero | 桌面最小高度 540px、上下 padding 28px、左右欄 45%／55% |
| 共用插畫容器 | 桌面最大 580px、比例 5：4；800px 以下隱藏且不掛載插畫 |
| Hero 主標題 | 桌面 56px、441–800px 為 32px、440px 以下 28px；行高 1.13 |
| Hero 說明／輔助文字 | 17px／12.5px；說明最大寬度 480px；桌面保留兩至三行，手機自然高度 |
| Hero CTA | 高度 44px、間距 12px、最小寬度 106px |
| 面板 | 圓角 14px、padding 20px（440px 以下 14px）、1px 細框、無陰影 |
| 分類卡 | 高 84px；桌面四欄、800px 以下兩欄 |
| 工作台側欄 | 188px，間距 22px；800px 以下改為可橫向捲動的一列 |
| 建立流程 | 主欄與預覽 2：1；800px 以下預覽移至下方 |
| 統計卡 | padding 16px、數值 27px |

## 日常 Hero 動畫

整張插畫緩慢浮動；星星與裝飾線以同一張圖裁出的疊層做輕微放大，因為只放大、不位移，不會露出原圖中被遮住或缺少的區域。沒有修改 PNG。`prefers-reduced-motion` 時全部停止。

## 刻意保留的差異

| 差異 | 原因 |
| --- | --- |
| 步驟名稱為「確認並建立」「商品設定」「優惠規則及確認」 | 需求明確指定；樣板文字仍是舊名稱 |
| 日常第三步為內容確認，不含運費與折扣欄位 | 團購規則不可套用到日常訂購 |
| 團購第二步為組合商品欄位，不含客製化群組 | 既有團購資料模型沒有客製化選項 |
| 分類與功能圖示使用既有 MUI icon | 樣板的幾何符號只是占位 |
| 團購卡使用購物袋素材，並顯示多商品進度與截止時間 | 呈現實際資料 |
| 手機清單的狀態與按鈕換到下一行 | 樣板會把標題擠成直排 |
| 「加入」按鈕不換行 | 樣板的按鈕文字會斷成兩行 |
| 我的訂單與歷史增加搜尋、角色、狀態篩選及情境頁籤 | 保留既有功能 |
| 歷史的「再次開單」為外框樣式 | 同列另有「查看」，與首頁一致 |
| 管理頁增加狀態標籤、截單、完成、取消、再次開單與訂單代碼 | 保留既有功能 |
| 頁面底部有模擬身分列 | 單一瀏覽器示範多人訂購所需 |
| 試算與拆分頁增加一行範例說明，拆分頁可編輯商品 | 標示起始數字為範例 |
| 未付款標籤文字較深、焦點外框為深藍 | 提高對比與鍵盤可見性 |

## 驗收方式

以 headless Chrome 將樣板與正式頁面在同一寬度截圖並排比對。寬度與結果見 `DEVELOPMENT_PROGRESS.md`。只有 Build 或單元測試通過時，不得宣稱視覺完成。


## 兩頁 Hero 一致性規範（2026-12-16）

- `HeroLayout` 是唯一外層配置來源，不接受 `illustrationMaxWidth`、`desktopTopSpacing` 等情境尺寸覆寫。
- 斷點沿用 orderingTheme：441px、801px、1200px。桌面使用 540px 最小高度；800px 以下只呈現文案，不設定 Hero 最小高度，上下 padding 16px。插畫外框隱藏，透過共用主題的 `md` media query 決定是否掛載圖片；伺服器預設不輸出圖片，桌面 hydration 後載入，外框預留尺寸避免跳動。
- 說明文字行高 1.55，1200px 以上保留兩行，801–1199px 保留三行；800px 以下自然高度。手機主標題上下距 12px、CTA 上距 16px／下距 8px、按鈕間距 8px；桌面維持 20px、25px／12px、12px。輔助文字至少保留 23.25px 行高。
- 插畫外框等尺寸、等比例置中；兩組 stage 寬度為外框的 96%，保留動畫空間。團購原始構圖較高，另將整個 stage 等比例縮至 96%，不改十個圖層的相對座標、堆疊或動畫。
- 日常素材仍維持 1167：820，團購 stage 維持 101：81；外層 5：4 不會拉伸圖像。團購不再使用 `overflow: clip` 裁掉邊緣動畫。
- 下方區塊沿用原本 30px 間距；本次未修改分類、篩選、導覽、其他頁面或主題。

### 前次完整插畫版量測（手機規格已由下節取代）

以獨立 headless Chromium、deviceScaleFactor 1、100% 縮放比對。靜態截圖啟用減少動態效果，另以正常動畫及實際導覽點擊檢查動態。

| viewport | 兩頁 Hero 高度 | 插畫外框 | 下方區塊起點 Y | 兩頁文字／CTA／外框差異 | 水平溢出 |
| --- | --- | --- | --- | --- | --- |
| 1440×900 | 540px | 580×464px | 642px | 0px | 0px |
| 1280×900 | 540px | 580×464px | 642px | 0px | 0px |
| 1024×900 | 540px | 536.80×429.44px | 642px | 0px | 0px |
| 768×1024 | 781.34px | 480×384px | 881.48px | 0px | 0px |
| 390×844 | 695.61px | 354×283.19px | 857.59px | 0px | 0px |

起點是各自下一個 section 的頂端，不代表首頁標題與團購搜尋欄內部文字基線必須相同。兩頁內容用途不同，不改其內部 UI。

已逐張檢視五張並排截圖，左為首頁、右為團購。原始構圖比例不同，因此只要求可見大小與重量接近，不假稱兩張插畫的像素輪廓完全一致。首頁原 PNG 的米黃色殘邊仍保留，沒有重繪或改色。

截圖與量測：[1440px](../design-reference/hero-consistency/comparison-1440.png)、[1280px](../design-reference/hero-consistency/comparison-1280.png)、[1024px](../design-reference/hero-consistency/comparison-1024.png)、[768px](../design-reference/hero-consistency/comparison-768.png)、[390px](../design-reference/hero-consistency/comparison-390.png)、[量測資料](../design-reference/hero-consistency/measurements.json)。

正常動畫與導覽切換驗收：五種寬度各實際切換至團購及返回首頁，每頁連續取樣 16 次（每次間隔 500ms），共 160 次。Hero 高度與下方起點保持穩定，所有圖片邊界均在插畫外框內，無水平溢出；首頁 7 組、團購 9 組動畫正常運作。詳見[動態量測](../design-reference/hero-consistency/motion-navigation.json)。

### 手機精簡版驗收（2026-12-16）

兩頁共用相同 RWD 規則，未修改分類、搜尋、訂單列表或商業邏輯。

| viewport | 兩頁 Hero 高度 | 下方區塊起點 Y | Hero 圖片 | 水平溢出 |
| --- | --- | --- | --- | --- |
| 390×844 | 286.44px（原 695.61px） | 448.42px（原 857.59px） | 不掛載 | 0px |
| 1440×900 | 540px（不變） | 642px（不變） | 首頁 7 張／團購 10 張 | 0px |

已實際檢視兩種尺寸的並排畫面，兩頁對應文字與按鈕位置一致。手機沒有 Hero 圖片或動畫；網路紀錄中團購仍載入列表卡片共用的購物袋圖片，並非隱藏 Hero 發出的下載。桌面正常模式維持首頁 7 組、團購 9 組動畫，減少動態效果模式停止動畫。分類、搜尋及列表提早約 409px 呈現。

截圖：[390px](../design-reference/hero-mobile/comparison-390.png)、[1440px](../design-reference/hero-mobile/comparison-1440.png)；[位置與圖片請求紀錄](../design-reference/hero-mobile/measurements.json)。
