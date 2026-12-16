"use client";

import { useState } from "react";
import { TextField } from "@mui/material";

const toCents = (text: string) => Math.max(0, Math.round((Number(text) || 0) * 100));

/** 以「元」輸入、以「分」回報；保留使用者正在輸入的文字，避免清空欄位時立刻跳回 0。 */
export default function MoneyInput({
  value,
  onChange,
  label,
  isOptional = false,
  disabled = false,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  label?: string;
  isOptional?: boolean;
  disabled?: boolean;
}) {
  const [text, setText] = useState(value === null ? "" : String(value / 100));

  const textValue = isOptional && !text.trim() ? null : toCents(text);
  const displayedText = textValue === value ? text : value === null ? "" : String(value / 100);

  return (
    <TextField
      type="number"
      disabled={disabled}
      value={displayedText}
      slotProps={{ htmlInput: { min: 0, step: "any", inputMode: "decimal", "aria-label": label } }}
      onChange={(event) => {
        const nextText = event.target.value;
        setText(nextText);
        onChange(isOptional && !nextText.trim() ? null : toCents(nextText));
      }}
    />
  );
}
