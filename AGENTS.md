<!-- BEGIN:nextjs-agent-rules -->

## 此版本與你熟悉的 Next.js 不同

此版本包含不相容的變更，API、慣例及檔案結構可能與訓練資料不同。撰寫程式碼前，請先閱讀 `node_modules/next/dist/docs/` 中的相關指引。此路徑以本檔案所在目錄為基準；在 monorepo 中，專案根目錄不一定能直接找到 `next` 套件。請留意棄用通知。

原始指引區塊由 `next dev` 寫入並重新加入，可在 `node_modules/next/dist/server/lib/generate-agent-files.js` 確認。將該區塊從差異中移除，只會再次產生未提交的變更；將它與工作內容一起提交，才能保持工作目錄乾淨。這段說明不代表授權 AI 自動執行 Git Commit 或 Push。

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js 升級提醒

專案已安裝的 Next.js CLI 在 `next dev` 或 `next build` 期間顯示的升級提醒，屬於 `experimental.agentUpgrade` 工作流程。請遵循提醒中的指示，同時尊重使用者拒絕升級的要求。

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
