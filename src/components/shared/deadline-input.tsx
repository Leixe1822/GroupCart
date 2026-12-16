"use client";

/**
 * 截止時間欄位：保留原生日期時間選擇器，下方提供常用時間的快速選項。
 */

import { useState } from "react";
import { Box, Button, TextField } from "@mui/material";
import { getQuickDeadlines } from "@/lib/deadline";
import Field from "./field";

export default function DeadlineInput({
  value,
  onChange,
  label = "截止時間 *",
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  // 固定計算基準，避免每次重繪都往後推算，讓剛選的「30 分鐘後」失去選取狀態
  const [baseTime, setBaseTime] = useState(() => new Date());

  /** 點擊時以當下時間重新計算，避免頁面開啟一段時間後選到過時的時間。 */
  function selectQuickDeadline(optionLabel: string) {
    const currentTime = new Date();
    setBaseTime(currentTime);

    // 頁面開著期間該時間可能已過，這時只更新選項，不變更欄位
    const option = getQuickDeadlines(currentTime).find((item) => item.label === optionLabel);
    if (option) onChange(option.value);
  }

  return (
    <Box sx={{ minWidth: 0 }}>
      <Field label={label}>
        <TextField
          required
          type="datetime-local"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </Field>
      {/* 按鈕放在 label 外，避免成為輸入框名稱的一部分；負邊距抵銷 Field 的下方間距 */}
      <Box
        role="group"
        aria-label="快速選擇截止時間"
        sx={{ display: "flex", flexWrap: "wrap", gap: "8px", mt: "-5px", mb: "13px" }}
      >
        {getQuickDeadlines(baseTime).map((option) => {
          const isSelected = option.value === value;

          return (
            <Button
              key={option.label}
              variant={isSelected ? "contained" : "outlined"}
              size="small"
              aria-pressed={isSelected}
              onClick={() => selectQuickDeadline(option.label)}
            >
              {option.label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}
