import { describe, expect, test } from "vitest";
import theme from "@/theme/theme";

// 以 WCAG 的 sRGB 相對亮度公式計算，避免四捨五入掩蓋未達標的組合。
function luminance(hex: string): number {
  const normalizedHex =
    hex.length === 4
      ? `#${hex
          .slice(1)
          .split("")
          .map((digit) => digit.repeat(2))
          .join("")}`
      : hex;
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(normalizedHex.slice(offset, offset + 2), 16) / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)];

  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

const { palette } = theme;

const textPairs = [
  ["主要文字與奶油白", palette.text.primary, palette.background.default],
  ["輔助文字與奶油白", palette.text.secondary, palette.background.default],
  ["輔助文字與白色", palette.text.secondary, palette.background.paper],
  ["品牌紅與深色文字", palette.primary.contrastText, palette.primary.main],
  ["主要按鈕與白字", palette.common.white, palette.primary.dark],
  ["天空藍與深色文字", palette.secondary.contrastText, palette.secondary.main],
  ["淺天空藍與深色文字", palette.accent.contrastText, palette.accent.main],
  ...(["success", "warning", "error", "info"] as const).map((name) => [
    `${name} 狀態文字與白色`,
    palette[name].main,
    palette.background.paper,
  ]),
];

describe("品牌色彩的無障礙對比", () => {
  test.each(textPairs)("%s 達到一般文字 AA", (_name, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  test("原始番茄紅搭配白字不適用於一般文字", () => {
    expect(contrast(palette.common.white, palette.primary.main)).toBeLessThan(4.5);
  });

  test.each([palette.background.default, palette.background.paper, palette.accent.main])(
    "焦點外框與 %s 背景至少有三比一對比",
    (background) => expect(contrast(palette.info.main, background)).toBeGreaterThanOrEqual(3),
  );
});
