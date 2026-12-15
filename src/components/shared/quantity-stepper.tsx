"use client";

/**
 * 數量加減按鈕（－ 數字 ＋），不會超出最小與最大值。
 */

import { Box, Button } from "@mui/material";

const buttonStyle = { borderRadius: "50%", width: 35, height: 35, minHeight: 35, p: 0 };

export default function QuantityStepper({
  label = "數量",
  value,
  min = 1,
  max = Infinity,
  disabled = false,
  onChange,
}: {
  label?: string;
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}
    >
      <Button
        variant="outlined"
        sx={buttonStyle}
        disabled={disabled || value <= min}
        aria-label={`減少${label}`}
        onClick={() => onChange(value - 1)}
      >
        −
      </Button>
      <Box component="b" aria-live="polite" sx={{ minWidth: "1ch", textAlign: "center" }}>
        {value}
      </Box>
      <Button
        variant="outlined"
        sx={buttonStyle}
        disabled={disabled || value >= max}
        aria-label={`增加${label}`}
        onClick={() => onChange(value + 1)}
      >
        ＋
      </Button>
    </Box>
  );
}
