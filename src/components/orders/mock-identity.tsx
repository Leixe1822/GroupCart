"use client";

import { Box } from "@mui/material";
import NativeSelect from "@/components/shared/native-select";
import Notice from "@/components/shared/notice";
import { useDailyOrderStore } from "@/store/dailyOrderStore";

const identities = [
  ["daily-host", "我（預設身分）"],
  ["daily-guest-1", "模擬同事一"],
  ["daily-guest-2", "模擬同事二"],
] as const;

/** 展示用身分切換。沒有正式登入與後端權限，因此必須持續標示，但只佔一列。 */
export default function MockIdentity() {
  const { currentMemberId, setMember, isLoading } = useDailyOrderStore();

  const value = identities.find(([id]) => id === currentMemberId)?.[0] ?? "daily-host";

  return (
    <Notice
      component="aside"
      aria-label="模擬身分"
      sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px 12px" }}
    >
      <Box sx={{ flex: "1 1 260px" }}>
        展示模式：資料只存在這個瀏覽器，沒有正式登入、跨裝置同步或後端權限。可切換身分模擬多人訂購。
      </Box>
      <NativeSelect
        label="模擬操作身分"
        value={value}
        options={identities}
        disabled={isLoading}
        onChange={setMember}
        sx={{ width: 150, "& .MuiInputBase-root, & select": { minHeight: 32, py: 0 } }}
      />
    </Notice>
  );
}
