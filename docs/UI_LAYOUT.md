# UI V2.2 版面規範

唯一版面依據為 `design-reference/GroupCart-UI-Prototype-V2.2.html`。本文件記錄樣板與正式程式的對照、主要尺寸，以及刻意保留的差異。先前 V2 以前的尺寸（500px Hero、硬陰影卡片、漢堡選單等）已不適用。

## 樣板函式與正式路由對照

| 樣板函式                                           | 正式路由                                            | 主要元件                                                                 |
| -------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------ |
| `home`、`hero`                                     | `/`                                                 | `daily-hero-section`、`category-card`、`home-orders`、`feature-card`     |
| `groups`、`hero`                                   | `/groups`                                           | `hero-section`、`featured-groups`、`group-card`                          |
| `choose`                                           | `/orders/create`                                    | `order-mode-selector`                                                    |
| `start`、`wizard`、`basic`                         | `/orders/create/daily`、`/groups/create`            | `wizard-layout`、`create-order-form`、`create-group-form`                |
| `menuSettings`、`dailyOpt`                         | `/orders/create/daily` 第二步                       | `menu-settings`、`menu-editor`、`option-group-editor`、`option-controls` |
| `openImport`、`importText`、`openScan`、`template` | 同上的對話框                                        | `menu-import-dialog`、`menu-template-dialog`                             |
| `ruleEditor`                                       | `/groups/create` 第三步                             | `discount-rule-fields`                                                   |
| `join`、`dailyJoin`、`dailyAdd`、`addCart`         | `/orders/[id]`                                      | `order-detail`、`order-menu-form`                                        |
| `checkout`                                         | `/orders/[id]` 的確認畫面                           | `order-checkout`                                                         |
| `shell`、`side`                                    | 工作台各頁                                          | `workspace-shell`                                                        |
| `dashboard`                                        | `/orders`                                           | `order-list`、`order-rows`、`my-groups`、`join-order-panel`              |
| `history`                                          | `/history`                                          | `order-list`（歷史模式）                                                 |
| `manage`                                           | `/orders/manage`（選擇訂單）、`/orders/[id]/manage` | `hosted-orders`、`order-management`、`order-dashboard`                   |
| `calc`、`alloc`                                    | `/groups/calculator`                                | `discount-calculator`、`payment-summary`、`lib/groupSettlement`          |
| `splitPage`                                        | `/groups/split`                                     | `bundle-split`、`bundle-progress`                                        |
| `legacyGroups`、`menuEditor`                       | 未移植                                              | 樣板保留的舊版選項編輯器；依需求改用新版共用群組介面                     |

`/groups/[id]`、`/groups/[id]/settlement` 在樣板中沒有對應頁面，沿用相同元件與間距。

## 主題與斷點

- `orderingTokens.ts` 存放色票，`orderingTheme.ts` 設定 MUI 元件；`/design-system` 仍使用原本的 `theme.ts`。
- 斷點 `sm` 441px、`md` 801px，對應樣板的 440px／800px media query。
- MUI 9 的 `Typography` 不接受 `color="text.secondary"`，會退回黑色；請使用 `color="textSecondary"`，或在 `sx` 內使用 `color: "text.secondary"`。
- `Panel` 以 CSS 變數 `--panel-padding` 切換內距，呼叫端可直接以 `p`、`px`、`py` 覆寫。

## 主要尺寸

| 項目           | 設定                                                                   |
| -------------- | ---------------------------------------------------------------------- |
| 內容寬度       | 外框 1200px；左右內距桌面 24px、800px 以下 18px                        |
| 頁面寬度       | 工作台 1100px、建立流程 1000px、點餐 900px、確認 760px、模式選擇 640px |
| 內文           | 15px、行高 1.55；小字 12.5px                                           |
| 標題           | h1 29px、h2 22px、h3 16px                                              |
| 日常 Hero 插畫 | 最大 620px                                                             |
| 團購 Hero 插畫 | 最大 500px，十層動畫不變                                               |
| 面板           | 圓角 14px、padding 20px（440px 以下 14px）、1px 細框、無陰影           |
| 分類卡         | 高 84px；桌面四欄、800px 以下兩欄                                      |
| 工作台側欄     | 188px，間距 22px；800px 以下改為可橫向捲動的一列                       |
| 建立流程       | 主欄與預覽 2：1；800px 以下預覽移至下方                                |
| 統計卡         | padding 16px、數值 27px                                                |

## 日常 Hero 動畫

整張插畫緩慢浮動；星星與裝飾線以同一張圖裁出的疊層做輕微放大，因為只放大、不位移，不會露出原圖中被遮住或缺少的區域。沒有修改 PNG。`prefers-reduced-motion` 時全部停止。

## 刻意保留的差異

| 差異                                                     | 原因                             |
| -------------------------------------------------------- | -------------------------------- |
| 步驟名稱為「確認並建立」「商品設定」「優惠規則及確認」   | 需求明確指定；樣板文字仍是舊名稱 |
| 日常第三步為內容確認，不含運費與折扣欄位                 | 團購規則不可套用到日常訂購       |
| 團購第二步為組合商品欄位，不含客製化群組                 | 既有團購資料模型沒有客製化選項   |
| 分類與功能圖示使用既有 MUI icon                          | 樣板的幾何符號只是占位           |
| 團購卡使用購物袋素材，並顯示多商品進度與截止時間         | 呈現實際資料                     |
| 手機清單的狀態與按鈕換到下一行                           | 樣板會把標題擠成直排             |
| 「加入」按鈕不換行                                       | 樣板的按鈕文字會斷成兩行         |
| 我的訂單與歷史增加搜尋、角色、狀態篩選及情境頁籤         | 保留既有功能                     |
| 歷史的「再次開單」為外框樣式                             | 同列另有「查看」，與首頁一致     |
| 管理頁增加狀態標籤、截單、完成、取消、再次開單與訂單代碼 | 保留既有功能                     |
| 頁面底部有模擬身分列                                     | 單一瀏覽器示範多人訂購所需       |
| 試算與拆分頁增加一行範例說明，拆分頁可編輯商品           | 標示起始數字為範例               |
| 未付款標籤文字較深、焦點外框為深藍                       | 提高對比與鍵盤可見性             |

## 驗收方式

以 headless Chrome 將樣板與正式頁面在同一寬度截圖並排比對。寬度與結果見 `DEVELOPMENT_PROGRESS.md`。只有 Build 或單元測試通過時，不得宣稱視覺完成。
