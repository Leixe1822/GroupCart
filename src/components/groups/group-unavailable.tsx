"use client";

/**
 * 團購載入中、找不到或載入失敗時顯示的畫面。
 */

import { Alert, Box, Button, Typography } from "@mui/material";
import { useGroupStore } from "@/store/groupStore";

export default function GroupUnavailable({
  title,
  isLoaded,
}: {
  title: string;
  isLoaded: boolean;
}) {
  const { error, fetchGroups } = useGroupStore();

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", my: "28px" }}>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        {title}
      </Typography>
      <Alert severity={error ? "error" : "info"}>
        {error ?? (isLoaded ? "找不到這筆團購。模擬團購新增資料在重新整理後會重設。" : "載入中……")}
      </Alert>
      {(error || isLoaded) && (
        <Button variant="outlined" sx={{ mt: "15px" }} onClick={() => void fetchGroups()}>
          重新載入
        </Button>
      )}
    </Box>
  );
}
