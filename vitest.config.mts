import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // 與 TypeScript 的 @/ 路徑對應一致，讓測試沿用應用程式的匯入方式。
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // 資料驗證、API、Store 與同步元件測試皆不需要額外的瀏覽器模擬環境。
    environment: "node",
    include: ["src/tests/**/*.test.{ts,tsx}"],
  },
});
