# 安全說明

GroupCart 是前端展示專案，資料只存在瀏覽器，沒有登入、後端與金流。本文件說明目前的防護，以及正式上線前必須補上的部分。

## 1. 圖片上傳 XSS

- **風險**：SVG 可以夾帶程式碼，`javascript:` 或外部網址也可能被當成圖片存入，造成 XSS 或載入不受信任的內容。
- **目前做法**：
  - 選檔時只接受 JPG、PNG、WebP，並檢查檔案大小。
  - 寫入前再用 Zod 檢查一次，只接受這三種格式的 base64 data URL；SVG、外部網址與 `javascript:` 都不符合格式。
  - 日常訂單的菜單照片會先縮小並重新編碼為 JPEG，主要目的是節省儲存空間。
- **對應檔案**：
  - [src/lib/groupImages.ts](../src/lib/groupImages.ts)：`getImageFileError`、`compressImage`
  - [src/lib/validation.ts](../src/lib/validation.ts)：`imageDataUrlSchema`
- **限制**：
  - 只檢查檔案類型與 data URL 格式，沒有檢查檔案的實際內容；正式版應由後端驗證並重新編碼。
  - 瀏覽器不支援壓縮時會改用原圖；團購照片則一律不壓縮，可能保留拍攝地點等中繼資料。

## 2. 操作權限

- **風險**：參與者若能截單、改價、標記付款或刪除訂單，會影響所有人的訂單與金額。
- **目前做法**：
  - 截單、收款、編輯訂單與菜單、更換菜單照片、再次開單及刪除，都會在 Mock API 檢查操作者是否為發起人，不只是隱藏按鈕。
  - 參與者只能修改或取消自己的明細，截單後不可變更。
- **對應檔案**：
  - [src/lib/dailyOrderValidation.ts](../src/lib/dailyOrderValidation.ts)：`assertDailyHost`、`assertDailyOpen`
  - [src/services/dailyOrderApi.ts](../src/services/dailyOrderApi.ts)：各項操作呼叫上述檢查
- **限制**：
  - 目前是**模擬身分，沒有真正登入**。任何人都能在頁面上切換成發起人，也能用開發者工具直接修改 localStorage，因此這些檢查只能展示商業規則，不是安全防線。
  - 正式版必須加入登入，並由後端依登入身分驗證每一次讀取與寫入。

## 3. 資料完整性

- **風險**：菜單變更讓已送出的訂單對不上、多個分頁互相覆蓋資料，或儲存空間不足時留下不完整的資料。
- **目前做法**：
  - 已有人點的品項不可修改或刪除，相關明細全部取消後才會解除；明細另外保存價格快照。
  - 每次操作前都重新讀取最新的 localStorage 並驗證格式，避免用舊資料覆蓋其他分頁建立的訂單。
  - 儲存空間不足時提示「瀏覽器儲存空間不足，請減少菜單照片或刪除舊訂單」，原有資料維持不變。
- **對應檔案**：
  - [src/services/dailyOrderApi.ts](../src/services/dailyOrderApi.ts)：`prepare`、`writeStorage`、`updateMenu`
  - [src/lib/dailyOrderValidation.ts](../src/lib/dailyOrderValidation.ts)：`assertOrderedProductsUnchanged`、`dailyDatabaseSchema`
- **限制**：
  - 兩個分頁修改同一筆資料時，以後儲存的為準，沒有版本衝突提示；其他分頁的變更需重新整理才看得到。
  - 清除瀏覽器資料後無法復原；正式版應使用資料庫交易與版本檢查。

## 4. 秘密與個資

- **風險**：API Key 寫進前端或提交到 Git 會外洩；真實姓名與聯絡方式不應出現在公開專案。
- **目前做法**：
  - 專案沒有串接外部服務，不需要也不包含 API Key；沒有提交 `.env`，且 `.gitignore` 已排除 `.env*`。
  - 示範資料使用虛構名稱，不含真實個資。
- **對應檔案**：
  - [.gitignore](../.gitignore)
  - [src/mocks/groups.ts](../src/mocks/groups.ts)、[src/mocks/menuTemplates.ts](../src/mocks/menuTemplates.ts)
- **限制**：
  - 使用者輸入的暱稱、備註與照片以明文存在 localStorage，共用電腦的其他使用者也看得到，請勿輸入敏感資料。
  - 日後若串接 AI 菜單辨識，金鑰必須放在後端，不可寫入前端。

## 實際測試結果

2026-12-16 執行：

```bash
npx vitest run src/tests/groupImages.test.ts src/tests/dailyOrder.test.ts
```

結果：2 個測試檔、54 項測試全部通過。與安全相關的測試包括：

1. 拒絕 SVG、外部網址與夾帶 script 的字串（XSS 防護）
2. 發起人權限、截單、取消與付款狀態
3. 只有發起人可以刪除已結束的訂單，刪除後不再出現在清單
4. 已有人點的品項不能修改或刪除，明細取消後才可以
5. 兩個分頁先後建立訂單，不會互相覆蓋

這些測試驗證的是前端與 Mock API 的規則，不代表正式環境的安全性。
