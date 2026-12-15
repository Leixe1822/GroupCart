import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "@mui/material/styles";
import { describe, expect, test, vi } from "vitest";
import theme from "@/theme/theme";
import { createMockData } from "@/mocks/groups";
import { FeaturedGroupsContent } from "@/components/home/featured-groups";
import GroupCard from "@/components/groups/group-card";
import HeroSection from "@/components/home/hero-section";
import FeatureSection from "@/components/home/feature-section";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { isNavigationActive } from "@/components/layout/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/orders/create" }));
const now = new Date("2030-01-01T00:00:00Z");
const snapshot = createMockData(now);

function renderGroups(overrides: Partial<Parameters<typeof FeaturedGroupsContent>[0]> = {}) {
  return renderToStaticMarkup(
    <ThemeProvider theme={theme}>
      <FeaturedGroupsContent
        groups={snapshot.groups}
        orders={snapshot.orders}
        checkedAt={now}
        isLoading={false}
        error={null}
        onRetry={() => {}}
        {...overrides}
      />
    </ThemeProvider>,
  );
}

describe("首頁團購展示狀態", () => {
  test("載入中不提前顯示空白狀態或舊卡片", () => {
    const html = renderGroups({ isLoading: true });
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain("目前沒有開放中的團購");
    expect(html).not.toContain("六入洗髮精共享團");
  });

  test("初次尚未取得時間快照時維持載入畫面", () => {
    expect(renderGroups({ checkedAt: null, groups: [] })).toContain("正在載入團購");
  });

  test("空資料與全部截止都顯示空白說明及重新整理按鈕", () => {
    expect(renderGroups({ groups: [] })).toContain("目前沒有開放中的團購");
    const html = renderGroups({ checkedAt: new Date("2031-01-01") });
    expect(html).toContain("目前沒有開放中的團購");
    expect(html).toContain("重新整理");
  });

  test("失敗提供錯誤訊息與重試按鈕", () => {
    const html = renderGroups({ error: "模擬 API 請求失敗，請稍後再試" });
    expect(html).toContain('role="alert"');
    expect(html).toContain("模擬 API 請求失敗，請稍後再試");
    expect(html).toContain("重新載入團購");
  });

  test("成功顯示既有資料，最多呈現三團並排除非開放團購", () => {
    const extraGroup = { ...snapshot.groups[0], id: "extra", name: "第四團" };
    const html = renderGroups({ groups: [...snapshot.groups, extraGroup] });
    expect(html).toContain("六入洗髮精共享團");
    expect(html).toContain("零食滿額免運團");
    expect(html).not.toContain("第四團");
    const closedHtml = renderGroups({ groups: [{ ...extraGroup, status: "closed" }] });
    expect(closedHtml).not.toContain("第四團");
  });

  test("卡片包含商品、可存取進度、截止時間與正確團購連結", () => {
    const html = renderToStaticMarkup(
      <ThemeProvider theme={theme}><GroupCard group={snapshot.groups[0]} orders={snapshot.orders} now={now} /></ThemeProvider>,
    );
    expect(html).toContain("虛構清新洗髮精");
    expect(html).toContain('aria-valuetext="已認購 4 件，上限 12 件"');
    expect(html).toMatch(/datetime="2030-01-08T00:00:00.000Z"/i);
    expect(html).toContain('href="/groups/group-shampoo"');
  });
});

describe("首頁與全站導覽", () => {
  test.each([
    ["/", "/", true], ["/groups", "/groups", true],
    ["/groups/group-shampoo", "/groups", true],
    ["/groups/group-shampoo/settlement", "/groups", true],
    ["/groups/create", "/groups", false], ["/groups/create", "/groups/create", true],
    ["/design-system", "/", false], ["/groups-other", "/groups", false],
  ])("路徑 %s 對導覽 %s 的選取狀態為 %s", (pathname, href, expected) => {
    expect(isNavigationActive(pathname, href)).toBe(expected);
  });

  // V2.2 定稿的手機版直接列出四個入口並換行，不再收合為彈出選單。
  test("導覽標記目前頁面，且所有寬度都直接列出四個入口", () => {
    const html = renderToStaticMarkup(<ThemeProvider theme={theme}><Navbar /></ThemeProvider>);
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('aria-label="主要導覽"');
    for (const href of ["/", "/groups", "/orders", "/orders/create"]) expect(html).toContain(`href="${href}"`);
    expect(html).not.toContain('aria-haspopup');
    expect(html).not.toContain('href="/design-system"');
  });

  test("首頁說明目前功能狀態，插畫與 CTA 可存取", () => {
    const html = renderToStaticMarkup(<ThemeProvider theme={theme}><HeroSection /><FeatureSection /><Footer /></ThemeProvider>);
    expect(html).toContain('href="/groups#featured-title"');
    expect(html).toContain('href="/groups/create"');
    expect(html).toContain('src="/images/hero/group-card.png"');
    expect(html).toContain("優惠引擎規劃中");
    expect(html).toContain("條件判定與結算規劃中");
    expect(html).toContain("模擬資料展示，非正式多人服務");
    expect(html).not.toContain('href="#"');
  });
});
