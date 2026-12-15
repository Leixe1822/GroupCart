"use client";

/**
 * 原生下拉選單的共用樣式，options 以 [值, 顯示文字] 傳入。
 */

import { TextField, type SxProps, type Theme } from "@mui/material";

export default function NativeSelect<Value extends string>({
  value,
  options,
  onChange,
  label,
  disabled,
  sx,
}: {
  value: Value;
  options: readonly (readonly [Value, string])[];
  onChange: (value: Value) => void;
  label?: string;
  disabled?: boolean;
  sx?: SxProps<Theme>;
}) {
  return (
    <TextField
      select
      value={value}
      disabled={disabled}
      sx={sx}
      slotProps={{ select: { native: true }, htmlInput: { "aria-label": label } }}
      onChange={(event) => {
        const selected = options.find(([optionValue]) => optionValue === event.target.value);
        if (selected) onChange(selected[0]);
      }}
    >
      {options.map(([optionValue, text]) => (
        <option key={optionValue} value={optionValue}>
          {text}
        </option>
      ))}
    </TextField>
  );
}
