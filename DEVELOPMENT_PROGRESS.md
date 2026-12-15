# 最新進度：UI V2.2 定稿移植

更新日期：2026-12-15（台北時間）。八個階段皆已實作，尚餘事項列於「未完成與已知限制」。沒有 Commit、Push、安裝套件或調整版本。以下「UI/UX 版面整改」之後的章節是先前紀錄，其尺寸與元件名稱已被本次取代。

## 各階段紀錄

| 階段 | 完成事項 | 主要檔案 |
|---|---|---|
| 1 檢查與保護 | 備份未提交內容、建立開發規範、完成樣板與路由對照 | `CLAUDE.md`、`AGENTS.md`、`docs/UI_LAYOUT.md` |
| 2 共用 Layout 與首頁 | V2.2 主題、頁首頁尾、Hero 放大與動畫、分類與功能卡 | `src/theme/ordering*`、`src/components/layout`、`home`、`shared` |
| 3 Dashboard 與流程 | 側欄、模式選擇、三步驟、即時預覽、預設截止時間 | `workspace-shell`、`wizard-layout`、`order-mode-selector`、`src/lib/deadline.ts` |
| 4 菜單設定 | 範本、批次貼上與預覽、圖片辨識示範、手動新增、共用群組與逐品項覆寫 | `menu-*`、`option-*`、`src/lib/menuDraft.ts`、`menuImport.ts` |
| 5 參與者點餐 | 依選項動態呈現、購物車、確認、一次送出、修改與取消 | `order-detail`、`order-menu-form`、`order-checkout`、`dailyOrderApi.submitCart` |
| 6 管理與歷史 | 明細、品項統計、收款、複製／分享／匯出、截單、再次開單 | `order-management`、`order-dashboard`、`order-list` |
| 7 團購試算 | 免運、滿額折扣、運費分攤、組合拆分、團購結算試算 | `discount-calculator`、`bundle-split`、`group-settlement`、`src/lib/groupSettlement.ts` |
| 8 驗收與文件 | 四種寬度比對並修正、測試、文件更新 | 本檔、`README.md`、`docs/UI_LAYOUT.md` |

由新元件取代而移除的未追蹤檔案：`src/components/orders/order-card.tsx`、`order-card-frame.tsx`、`line-form.tsx`。

## 驗證結果

| 項目 | 結果 |
|---|---|
| `npm run lint` | 通過 |
| `npm run typecheck` | 通過 |
| `npm test` | 14 個檔案、209 項通過（修改前 162 項） |
| `npm run build` | 通過 |
| 瀏覽器操作 | 1440、1280、768、390px 各執行一次完整流程：建立、匯入、存範本、兩位同事訂購、修改、收款、截單、再次開單、團購加入與建立、試算、拆分；無 console 錯誤 |
| 水平溢出 | 上述四種寬度的整頁皆無溢出 |
| 視覺比對 | 以樣板並排截圖；逐頁目視 1440 與 390，768 目視首頁、我的訂單與建立流程，1280 目視首頁 |
| 動畫 | 兩套 Hero 動畫執行中；減少動態效果時數量為 0 |

因版面定稿而更新斷言的測試：`home.test.tsx`、`daily-home.test.tsx`、`ui-layout.test.tsx`、`dailyOrder.test.ts`（漢堡選單、頁尾連結、舊訂單卡片、「訂購中」文字）。沒有刪除測試規則或停用檢查。

## 比對後修正的落差

- 次要文字因 MUI 9 不接受 `color="text.secondary"` 而變黑。
- 面板內距覆寫被 media query 蓋過，使功能卡與清單過高。
- 多行輸入框套用單行最小高度而過高。
- 768px 左右內距應為 18px；手機統計數值應維持 27px。
- 組合拆分的進度應位於認購列之後。

## 未完成與已知限制

- 圖片辨識沒有串接 AI／OCR，固定示範品項與圖片無關。
- 沒有登入、跨裝置同步、後端權限與金流。分享連結只能在同一瀏覽器開啟。
- 團購資料存在記憶體，重新整理會重設；結算僅為試算，不寫入結算紀錄。
- 購物車只存在頁面狀態，未送出前重新整理會消失。
- 「匯出訂單」是複製參與者明細文字，不產生檔案。
- 團購商品沒有客製化選項，最高單價條件也沒有設定介面。
- 390px 下，客製化內容較長時，參與者明細表需要在表格內橫向捲動才能看到收款按鈕；收款管理頁籤不需捲動。
- 未在實體手機、Safari 或 Firefox 測試，也未做螢幕報讀實測。headless 環境無法使用剪貼簿，自動複製只驗證到手動複製的備援畫面。

## 下一階段

1. 在一般瀏覽器確認剪貼簿複製，並以實體手機檢查。
2. 決定正式後端與登入方式，再處理跨裝置分享。
3. 若要串接圖片辨識，須由伺服器端呼叫，API Key 不得進入前端。

---

# 先前紀錄：UI/UX 版面整改

更新日期：2026-12-15（台北時間）。本次已暫停其他新功能，只調整共用 Layout、元件、頁面配置與相關 UI 互動。沒有 Commit、Push、套件升級或圖片重繪。

## 頁面整改結果

| 頁面 | 整改前 | 整改後 |
|---|---|---|
| 全站 | 首頁 Header 有 1586px、Logo 最大 43px 等專屬覆寫 | Header、主要內容與 Footer 共用 1200px PageContainer，Header 最小 72px、Logo 28px |
| 首頁／團購 Hero | 各自一套大版面、H1 最大 96px、右圖無 500px 限制 | 共用 HeroLayout，45：55 欄寬、32px gap、H1 56px、圖像最大 500px |
| 首頁 | 分類按鈕、四步流程、一般列表與文字團購入口 | 四張分類卡、橫向進行中資訊卡、三項功能卡、最近紀錄與再次開單、淺藍團購 Banner，順序依本次需求 |
| 團購頁 | 篩選與卡片資訊配置不一致 | 分類／搜尋在前，進行中的團購在後；共用卡片框架保留價格及各商品進度 |
| `/orders/create` | 直接顯示日常表單 | 直向雙模式選擇卡片、預設日常、品牌紅描邊、Radio 與全寬下一步 |
| `/orders/create/daily` | 尚無此路由 | 承接原日常表單，不修改資料操作；分類入口直接預選分類 |
| 我的訂單／歷史 | 重複一般 Paper 排版 | OrderCard 一般、精簡與歷史 variant；日常無成團進度；歷史發起人可透過 Dialog 再次開單 |
| 訂單詳細／管理 | 標題與所有明細、統計及付款一路直排 | 共用資訊 Header；管理頁 2×2 統計、參與者／品項／收款三 Tabs，底部保留所有管理操作 |
| `/design-system` | 既有已確認規範 | 檔案內容保持一致；使用全站共用 Header |

## 尺寸與元件

- Container 最大 1200px，桌面有效內容寬 1136px；左右留白沿用 Theme。
- Hero 桌面最小高度 448px，團購依原圖比例自然約 449px；H1 56px、行高 1.15，內文 18px，CTA 最小 48px。
- 日常圖像最大約 500×351.3px，另有上下各 3px 動畫空間；團購 stage 最大約 500×401px。
- 900px 以下 Hero 堆疊；分類 2×2，桌面四欄；功能桌面三欄；統計固定 2×2；Dashboard Tabs 可橫向捲動。
- 共用 PageContainer、HeroLayout、SectionHeading、CategoryCard、FeatureCard、OrderCardFrame／OrderCard、StatCard 與 ReopenOrderButton；Navbar／Footer 沿用。
- 尺寸是 CSS 設定與比例推算，尚無瀏覽器量測。詳細規範見 [UI/UX 版面規範](docs/UI_LAYOUT.md)。

## 指定區塊與既有功能

首頁已依序包含 Hero、今天想一起訂什麼、進行中的訂單、讓集體訂購變得更簡單、最近訂購紀錄、團購 Banner 與共用 Footer。清單沿用既有載入、錯誤、重試與空狀態。

管理統計使用實際參與者與有效明細計算，尚未收款只加總未付款參與者的有效金額，取消明細不計入。付款切換、截單、完成、取消、分享、店家訂單複製與再次開單仍呼叫原 Store／API。未增加其他業務功能。

## 實際修改檔案

- `src/app/groups/page.tsx`。
- `src/app/layout.tsx`。
- `src/app/orders/create/page.tsx`。
- `src/app/page.tsx`。
- `src/components/groups/group-card.tsx`。
- `src/components/home/daily-hero-illustration.module.css`。
- `src/components/home/daily-hero-section.tsx`。
- `src/components/home/featured-groups.tsx`。
- `src/components/home/hero-section.tsx`。
- `src/components/layout/footer.tsx`。
- `src/components/layout/navbar.tsx`。
- `src/components/layout/navigation.ts`。
- `src/components/orders/order-detail.tsx`。
- `src/components/orders/order-list.tsx`。
- `src/tests/daily-home.test.tsx`。
- `README.md`、`DEVELOPMENT_PROGRESS.md`。

## 新增檔案

- `src/app/orders/create/daily/page.tsx`。
- `src/components/home/category-card.tsx`。
- `src/components/home/feature-card.tsx`。
- `src/components/layout/hero-layout.tsx`。
- `src/components/layout/page-container.tsx`。
- `src/components/orders/category-icon.tsx`。
- `src/components/orders/order-card-frame.tsx`。
- `src/components/orders/order-card.tsx`。
- `src/components/orders/order-dashboard.tsx`。
- `src/components/orders/order-mode-selector.tsx`。
- `src/components/orders/reopen-order-button.tsx`。
- `src/components/shared/section-heading.tsx`。
- `src/components/shared/stat-card.tsx`。
- `src/tests/ui-layout.test.tsx`。
- `docs/UI_LAYOUT.md`。

## 驗證結果

- `npm run lint`：通過。
- `npm run typecheck`：通過。
- `npm test`：12 個測試檔、162 項測試通過。新增 10 項 UI 測試；原首頁測試依指定標題變更更新，沒有刪除舊案例。
- `npm run build`：通過，包含新的日常建立表單子路由。
- `git diff --check`：通過。
- HTTP 200：`/`、`/groups`、`/orders/create`、`/orders/create/daily?category=lunch`、`/groups/create`、日常訂單詳細及管理測試路徑、`/design-system`。
- 首頁與團購頁的伺服器 HTML 具有相同 Header 容器樣式及 Hero 樣式，兩頁各有單一 h1 與 main。這不是瀏覽器視覺驗證。
- 修改前後 SHA-256 比對：Theme、Design System、services、store、types、lib 與 public 全部內容一致。舊十層插畫 TSX／CSS 也未修改。
- 動態訂單測試 URL 僅驗證路由可渲染；完整資料呈現由元件及既有業務測試涵蓋，未宣稱已完成瀏覽器操作驗收。

## 未完成驗收與已知問題

1. 瀏覽器工具回報無可用瀏覽器且連線 host unavailable，無法排除瀏覽器縮放因素或量測實際位置。1440×900、1280×800、768×1024、390×844 的視覺與水平溢出驗收皆未完成；已從程式移除明確存在的尺寸差異。
2. 需要瀏覽器完成模式 Radio／下一步、分類預選、再次開單 Dialog、Dashboard 三 Tabs、付款切換與手機選單的實際點擊／鍵盤驗收。
3. 日常 PNG 原始裁切版有 131,919 個全透明像素、無半透明像素，其餘不透明區仍包含米黃色原背景；另外兩個右側版本完全不透明。背景與頁面底色不同形成殘邊，不是重疊動畫。維持原裁切版並移除額外多邊形裁切，未修改圖片或粗暴剪掉角色；殘色與少量左緣原稿文案仍需精修素材。
4. 原始資料沒有商品照片，團購卡片使用已有購物袋素材並標為商品示意；日常使用分類 icon。沒有產生假商品照片。
5. 團購進階條件與優惠介面仍未完成，模式頁已有說明。本次沒有趁版面整改開發其他功能。

## 下一個具體任務

恢復瀏覽器工具後，以 100% 縮放，在上述四種 viewport 驗證八個指定頁面。先確認 1440×900 能看到完整 Header／Hero 與分類入口，再檢查 390px 卡片、Dashboard Tabs 與模式選擇；需要時只微調共用版面規範。另取得精修透明 Hero 素材後再處理殘邊，保持原角色與構圖。

以下保留前一階段的開發紀錄；其中舊版尺寸與待辦以本節及 `docs/UI_LAYOUT.md` 的最新規範為準。

---

# GroupCart 開發接續紀錄

更新日期：2026-12-15（台北時間）。

## 本次範圍與保留事項

依本次產品重整需求接續既有專案，未初始化、升級套件、Commit 或 Push。開始前已檢查 `git status`、差異、README、AGENTS、型別、Mock API、Store、驗證、頁面、Theme、測試與素材包。

工作開始時已有 README、Root Layout、首頁、Theme 的未提交修改，以及未追蹤的 Design System、共用版面、團購卡片、Hero、素材與測試。本次保留這些成果；`src/theme/theme.ts`、`src/app/design-system/`、舊 Hero 插畫 TSX／CSS 及原 PNG 沒有被本次修改。Git 顯示它們有差異，不代表差異是本次產生。

## 各階段實際狀態

| 階段 | 完成內容 | 驗證與剩餘項目 |
|---|---|---|
| Phase 1 | 盤點既有架構與未提交修改，確認舊十層 Hero 動畫、團購頁原為預留內容；閱讀新素材 IMPLEMENTATION、layout、母版與合成圖 | 基準 9 個測試檔、120 項測試通過 |
| Phase 2 | 將既有 Hero 元件組合至 `/groups`，新增日常訂購、管理與歷史路由 | Next.js 路由型別、正式建置與 HTTP 回應通過 |
| Phase 3 | 導覽改為首頁、探索團購、我的訂單、建立訂單；保留手機選單與 active state，更新 Footer | 原導覽測試及新增日常路徑測試通過 |
| Phase 4 | 新版日常首頁文案、素材、分類入口、私人進行中訂單、流程、最近紀錄、次要團購入口；整體 3px 浮動及減少動態效果 | 靜態 HTML 與素材比對通過；瀏覽器視覺驗收未完成；星星／線條仍在原構圖中，未獨立動畫 |
| Phase 5 | 原 Hero 與圖層保留；團購名稱搜尋、依商品名稱分類、公開列表、價格與容量、基本開團及加入／修改／取消介面 | 舊回歸測試通過；優惠引擎、進階條件 UI、結算仍未完成 |
| Phase 6 | 日常型別與通用單／多選群組、預設值、加價、價格快照、付款與私人活動；重用原團員、狀態與數量型別 | 型別與金額／選項測試通過，日常不引入團購容量門檻 |
| Phase 7 | 日常非同步 API、身分模擬、參與者、明細增改取消、截單／結束、付款、歷史、再次開單與 Zustand；共用模擬請求機制 | 截止／權限／資料隔離／重複提交／路由請求等待等測試通過 |
| Phase 8 | 建立、分享代碼／連結加入、參與、管理、付款、店家彙整、角色／狀態篩選與歷史頁面 | 路由可回應；尚未完成瀏覽器點擊、剪貼簿與 RWD 驗收 |
| Phase 9 | 更新 README、AGENTS、本接續紀錄；新增日常業務與首頁測試 | 四項正式指令全部通過，詳見下方 |

## 實際修改與新增檔案

### 本次修改的既有檔案

- `AGENTS.md`、`README.md`。
- `src/app/layout.tsx`、`src/app/page.tsx`。
- `src/app/groups/page.tsx`、`src/app/groups/create/page.tsx`、`src/app/groups/[id]/page.tsx`。
- `src/components/layout/navigation.ts`、`navbar.tsx`、`footer.tsx`。
- `src/components/home/hero-section.tsx`：保留原圖與文案，更新團購 CTA 及實際功能說明。
- `src/components/home/featured-groups.tsx`：加入搜尋、分類與完整列表。
- `src/components/groups/group-card.tsx`：補上原價與整組優惠價。
- `src/services/mockApi.ts`：抽出並重用原延遲與失敗機制，團購商業規則未替換。
- `src/tests/home.test.tsx`：目前路由 mock 改為新的主要建立入口，保留原測試案例。

### 本次新增檔案

- `src/app/orders/page.tsx`、`create/page.tsx`、`[id]/page.tsx`、`[id]/manage/page.tsx`。
- `src/app/history/page.tsx`。
- `src/components/orders/create-order-form.tsx`、`menu-editor.tsx`、`mock-identity.tsx`、`line-form.tsx`、`order-detail.tsx`、`order-list.tsx`。
- `src/components/groups/create-group-form.tsx`、`group-detail.tsx`。
- `src/components/home/daily-hero-section.tsx`、`daily-hero-illustration.tsx`、`daily-hero-illustration.module.css`。
- `src/types/dailyOrder.ts`。
- `src/lib/dailyOrderValidation.ts`、`dailyOrderPresentation.ts`。
- `src/services/dailyOrderApi.ts`、`mockRequest.ts`。
- `src/store/dailyOrderStore.ts`。
- `src/tests/dailyOrder.test.ts`、`daily-home.test.tsx`。
- `public/images/daily-hero/`：素材包原始 21 個檔案。
- `DEVELOPMENT_PROGRESS.md`。

## 最終驗證結果

- `npm run lint`：通過。
- `npm run typecheck`：通過。
- `npm test`：11 個測試檔、152 項測試通過；原有 120 項保留。
- `npm run build`：通過，包含所有新路由與 `/design-system`。
- `git diff --check`：通過。
- ZIP 與 `public/images/daily-hero/` 的 21 個檔案逐位元組比對：完全一致。
- HTTP 200：首頁、團購列表／建立／詳細／結算、我的訂單／建立／詳細／管理、歷史及 Design System。日常詳細／管理使用測試路徑確認路由可渲染，並不代表測試代碼存在於 Mock API。
- 首頁 HTML：單一 `h1`、單一 `main`、新 Hero 圖片及有效路由入口。
- 兩項新問題先以失敗測試重現再修正：寫入回傳物件可能改動 API 內部資料；列表請求進行中導致詳細頁初次讀取被拒絕。兩項回歸測試現已通過。

## 已知限制與未完成事項

1. 瀏覽器工具回報「The browser access host is unavailable」，未能取得實際桌面／手機畫面或執行點擊。不能宣稱已通過母版疊圖、水平溢出、手機選單焦點、動畫遮擋或完整互動驗收。
2. 新 Hero 使用原始右側裁切圖與 CSS 左緣裁切，保留人物交疊。左緣殘字、背景銜接及裁切邊緣需在實際畫面確認。星星閃爍與線條間歇出現尚未獨立實作，避免未驗證的拆圖露出缺口。
3. 日常 API 只支援同一瀏覽器的 localStorage 模擬；不支援跨裝置、即時多分頁同步、正式登入或後端安全。資料毀損／儲存空間錯誤會顯示操作失敗，尚無資料匯入／修復 UI。
4. 團購新增資料仍為記憶體保存，重新整理重設；單一商品開團 UI 與無條件參團已接通，進階多商品／優惠條件 UI 及公平結算未完成。
5. 沒有第三方金流；付款只做紀錄。日常菜單價格快照具測試，但沒有開單後編輯菜單的操作介面。

## 下一個具體任務

恢復瀏覽器連線後，開啟既有 `http://localhost:3000`，依序完成：

1. 在 375、768、1440px 檢查 `/`、`/groups`、`/orders/create` 與管理頁的水平溢出及 Hero 比例，與兩套母版疊圖比對。
2. 建立含單選必填、多選加價與備註的日常訂單，複製連結，切換同事加入，新增／修改／取消，切回發起人核對彙整與付款。
3. 截單後確認按鈕與 API 一致拒絕修改；標記完成、查看歷史、再次開單，確認參與者與付款皆未複製。
4. 重新整理確認日常資料恢復，測試不存在代碼、剪貼簿失敗與空狀態。
5. 檢查原團購開團／參團、手機導覽、鍵盤焦點與減少動態效果；確認 `/design-system` 未變。
6. 在視覺驗證允許的範圍內決定是否加入星星與線條的微動畫，不重繪素材或讓遮擋物件大幅移動。

本機已有使用者的 Next.js 開發伺服器；本次未停止該程序。啟動另一個伺服器時 CLI 提示既有實例，後續直接以既有伺服器驗證 HTTP。
