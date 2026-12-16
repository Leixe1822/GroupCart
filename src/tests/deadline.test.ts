import { describe, expect, test } from "vitest";
import { getQuickDeadlines } from "@/lib/deadline";

const getLabels = (now: Date) => getQuickDeadlines(now).map((option) => option.label);

describe("截止時間快速選項", () => {
  test("上午 10:00 提供全部 4 個選項，數值為當地時間", () => {
    expect(getQuickDeadlines(new Date(2030, 0, 1, 10, 0))).toEqual([
      { label: "30 分鐘後", value: "2030-01-01T10:30" },
      { label: "1 小時後", value: "2030-01-01T11:00" },
      { label: "今天 12:00", value: "2030-01-01T12:00" },
      { label: "今天 15:00", value: "2030-01-01T15:00" },
    ]);
  });

  test("已過的今日時間不再提供", () => {
    expect(getLabels(new Date(2030, 0, 1, 13, 0))).toEqual(["30 分鐘後", "1 小時後", "今天 15:00"]);
    expect(getLabels(new Date(2030, 0, 1, 16, 0))).toEqual(["30 分鐘後", "1 小時後"]);
  });

  test("剛好到達的時間視為已過，避免選到無效的截止時間", () => {
    expect(getLabels(new Date(2030, 0, 1, 12, 0))).not.toContain("今天 12:00");
  });

  test("接近午夜時，相對時間會跨到隔天", () => {
    expect(getQuickDeadlines(new Date(2030, 11, 31, 23, 40))).toEqual([
      { label: "30 分鐘後", value: "2031-01-01T00:10" },
      { label: "1 小時後", value: "2031-01-01T00:40" },
    ]);
  });
});
