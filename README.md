# GroupCart — 智慧共享購物平台

目前已完成基礎架構、資料型別、模擬資料、Mock API、輸入與業務驗證及 Zustand 狀態管理。頁面仍保留預留內容。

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
- `src/store`：Zustand 狀態與非同步操作。
- `src/types`：團購、商品、團員、訂單、優惠及結算資料型別。
- `src/lib`：`validation.ts` 負責 Zod 格式與快照一致性；`orderValidation.ts` 負責截止判斷與訂單容量規則。
- `src/services`：具模擬延遲與可重現失敗情境的 Mock API。
- `src/mocks`：三種虛構情境的初始資料工廠。
- `src/theme`：MUI 主題，目前使用預設值，尚未決定最終視覺設計。
- `src/tests`：Vitest 測試。

目錄中的 `.gitkeep` 保留原有架構；資料與商業規則不放入 UI 元件。

## 路由與元件邊界

提供 `/`、`/groups`、`/groups/create`、`/groups/[id]`、
`/groups/[id]/settlement`。動態路由目前僅顯示編號，不代表真實團購資料。

Layout 與頁面保留 Server Component；動態頁依 Next.js 16 規範等待 `params`。
Client Providers 集中管理 MUI ThemeProvider、CssBaseline 與
`@mui/material-nextjs/v16-appRouter` 樣式快取，支援伺服器串流樣式注入。
全域重設交由 CssBaseline 處理，不使用 Tailwind 或預設範本 CSS。

Vitest 使用 Node 環境驗證輸入格式、業務規則、Mock API、Store 與同步元件輸出。
每個測試重新建立 API 與 Store，時鐘可注入；延遲測試使用模擬計時器。
目前不涵蓋瀏覽器互動或非同步 Server Component。


## 資料模型與金額約定

- `Group` 包含商品、主揪識別碼、截止時間、狀態、優惠規則與基本運費。
- `Product` 的 `unitsPerBundle` 表示每組件數，`maxBundles` 表示可購買組數；容量由兩者相乘推導。
- `Member` 僅包含虛構識別碼及暱稱。主揪及訂單以識別碼參照團員。
- `Order` 以 `groupId`、`memberId` 關聯團購與團員；`OrderItem.quantity` 是單件數量。商品識別碼在同一團購內唯一。
- `JoinCondition` 為無條件參團或指定單一商品的最高單價。該商品必須存在於訂單中；條件比較的是套用組合或階梯價格後、滿額折扣前且不含運費的單件價格。本階段只驗證並保存條件，不判定是否成立訂單。
- `PricingRule` 使用 `type` 區分商品階梯價格、團購滿額折扣與免運。階梯門檻以指定商品的單件總量計算；滿額折扣及免運皆以折扣前商品總額判定，不含運費。每個商品最多一條階梯規則，整團各最多一條滿額折扣及免運規則。
- 所有金額使用新臺幣分的非負安全整數，例如 `10000` 代表一百元，不儲存浮點金額。日期使用含時區的 ISO 8601 字串。
- 不儲存認購總數、剩餘容量或即時試算金額，以免與訂單不一致。`pending` 與 `confirmed` 占用容量，`cancelled` 不占容量；只有 `pending` 可修改或取消。
- `Settlement` 僅定義結算結果快照：結果狀態、商品金額、折扣、運費與各團員應付金額。總應付金額由商品金額減折扣加運費推導，本階段不產生結算資料。

## 模擬資料與 API

`createMockData()` 每次建立獨立虛構資料，截止時間為注入時間的七天後：

| 情境 | 初始狀況 | 展示目的 |
|---|---|---|
| 六入洗髮精 | 已認購四件，最多兩組共十二件 | 可只認購需要的數量，尚未湊滿一組 |
| 保養品 | 已認購九件，十件有進一步優惠，上限十二件 | 接近優惠門檻與認購上限，包含最高單價條件 |
| 零食 | 商品原價合計九百元，一千元折扣、一千二百元免運 | 展示滿額折扣與免運門檻 |

洗髮精的組合價直接保存在商品中，無須重複建立優惠規則。團購描述僅保留固定產品情境，不儲存認購總量或即時商品金額；上表數字僅代表初始展示資料。所有資料均為虛構，無真實個人資訊。

`createMockApi({ delayMs, now, initialData })` 建立獨立記憶體資料來源，預設延遲為 200 毫秒。`mockApi` 為客戶端共用實例。

初始化時透過 `groupSnapshotSchema` 驗證完整資料格式、同類識別碼唯一性、主揪與訂單關聯、商品所屬團購及有效訂單總容量。不合法資料會立即拋出繁體中文錯誤，不建立 API 實例。已截止或結團的合法歷史資料仍可載入，取消訂單不占容量；是否允許新增或變更訂單，另由操作當下的業務驗證判斷。

| 方法 | 輸入及回傳 |
|---|---|
| `getGroups()` | 回傳包含 `groups`、`orders`、`members` 的完整快照 |
| `getGroupById(groupId)` | 回傳單一團購、其訂單及相關團員；不存在時拒絕請求 |
| `createGroup(input)` | 驗證資料與主揪，產生 ID 及 `open` 狀態，回傳完整快照 |
| `createOrder(input)` | 驗證團員、團購、商品與容量，建立 `pending` 訂單，回傳完整快照 |
| `updateOrder(orderId, input)` | 僅修改認購項目及參團條件，排除原訂單數量後驗證，回傳完整快照 |
| `cancelOrder(orderId)` | 驗證後標記取消並釋放容量，回傳完整快照 |

透過 `api.failNext("createOrder")` 可讓該實例下一次指定操作失敗，其他操作不受影響，不使用隨機失敗。重新建立工廠實例即可重設資料與失敗設定。

所有匯出的 Zod schema 直接提供繁體中文格式錯誤，包含物件、陣列與巢狀欄位；`parseInput()` 保留原訊息，不以漢字偵測取代錯誤設定。

Zod 處理格式與輸入內部一致性；業務驗證則讀取 API 最新資料，檢查團購狀態、截止時間、商品存在性與容量。新增、修改及取消均受截止時間與狀態限制。建立團購與訂單操作共用截止時間判斷，無效截止時間或時鐘會立即拒絕，不會寫入資料。延遲後的容量驗證與寫入之間不再等待，避免同一實例的同時請求超賣。輸入解析及回傳快照皆隔離可變參照，失敗不改動資料。

## Zustand 狀態與同步

`useGroupStore` 提供客戶端狀態，`createGroupStore(api, currentMemberId)` 供測試或獨立生命週期建立實例。不要在 Server Component 操作共用 Store。

- State：`groups`、`orders`、`currentMemberId`、`isLoading`、`error`。
- Actions：`fetchGroups()`、`createGroup()`、`joinGroup()`、`updateOrder()`、`cancelOrder()`、`clearError()`。
- 建立團購及參團時，自動使用目前團員作為主揪或訂購者。預設團員為虛構小芽，尚未建立身分切換介面。
- API 是唯一權威資料來源；Store 初始列表為空，只儲存成功回傳的團購及訂單快照，不另建模擬資料，也不進行樂觀更新。
- 每個非同步 Action 回傳 `Promise<boolean>`。成功為 `true`；失敗或忙碌拒絕為 `false`。失敗保留有效資料並更新 `error`，忙碌拒絕不更動進行中的狀態。`clearError()` 不會中止進行中的請求。
- 單一請求鎖涵蓋讀寫操作，禁止請求交錯及重複提交；完成後解除鎖並關閉載入狀態。取捨是不同團購的操作也不能並行，呼叫端需等待完成後再提交。
- 寫入成功直接使用該次 API 回傳的完整快照，不額外發送可能失敗的重新讀取請求。直接呼叫 API 或其他 Store 實例的變更不會自動推送，需再次呼叫 `fetchGroups()`。

## 已知限制

- 僅有記憶體 Mock API，重新載入會重設；沒有 LocalStorage persistence、hydration 或正式後端。
- 沒有登入、身分授權、金流或物流；團員存在性檢查不是權限驗證，前端及 Mock API 驗證不是正式後端安全機制。
- 沒有優惠計算引擎、條件式訂單成立判定或結算演算法；多種價格規則組合、湊組不足的處理及金額分攤餘數仍待後續決定。
- Store 不負責優惠與結算計算，頁面尚未串接 Store，維持既有預留內容、配色與版型。
