"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** 伺服器與首次 hydration 回傳 false。用於依賴裝置時間或隨機代碼的表單，避免兩端內容不一致。 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
