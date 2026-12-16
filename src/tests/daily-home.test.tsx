/** 首頁入口、伺服器插畫延後載入與原始圖層的回歸檢查。 */
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "@mui/material/styles";
import { expect, test, vi } from "vitest";
import theme from "@/theme/theme";
import HomePage from "@/app/page";
import DailyHeroIllustration from "@/components/home/daily-hero-illustration";
import HeroIllustration from "@/components/home/hero-illustration";
import GroupsPage from "@/app/groups/page";
import {
  isNavigationActive,
  navigationItems,
  mobileNavigationItems,
} from "@/components/layout/navigation";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));

test("日常首頁保留有效入口，伺服器不提前載入裝飾圖片", () => {
  const html = renderToStaticMarkup(
    <ThemeProvider theme={theme}>
      <HomePage />
    </ThemeProvider>,
  );
  expect(html).toContain("少一點混亂，多一點效率");
  expect(html).not.toContain('src="/images/daily-hero/hero-right-clipped.png"');
  expect(html).not.toContain('src="/images/hero/group-card.png"');
  expect(html).toContain('href="/orders/create"');
  expect(html).toContain('href="/orders#join-order"');
  expect(html).toContain("進行中的訂單");
  expect(html).toContain("最近訂購紀錄");
  expect(html).not.toContain("六入洗髮精共享團");
  expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
});
test("日常插畫的動態圖層只包含星星與裝飾線，不拆動互相遮擋的角色", () => {
  const html = renderToStaticMarkup(
    <ThemeProvider theme={theme}>
      <DailyHeroIllustration />
    </ThemeProvider>,
  );
  expect(html).toContain('src="/images/daily-hero/hero-right-clipped.png"');
  const layers = [...html.matchAll(/src="\/images\/daily-hero\/assets\/([^"]+)\.png"/g)]
    .map((match) => match[1])
    .sort();
  expect(layers).toEqual([
    "accent-badge",
    "accent-mascot",
    "accent-receipt",
    "accent-yellow",
    "star-right",
    "star-top",
  ]);
  expect(html).toContain('aria-hidden="true"');
});
test("探索團購保留原文案與入口，伺服器不提前載入 Hero", () => {
  const html = renderToStaticMarkup(
    <ThemeProvider theme={theme}>
      <GroupsPage />
    </ThemeProvider>,
  );
  expect(html).toContain("少一點囤貨，多一點分享");
  expect(html).not.toContain('src="/images/hero/group-card.png"');
  expect(html).toContain('href="/groups/create"');
  expect(html).not.toContain("daily-hero/");
  expect(html).toContain("商品分類");
});
test.each([
  ["/orders", "/orders", true],
  ["/orders/abc", "/orders", true],
  ["/orders/abc/manage", "/orders", true],
  ["/history", "/orders", true],
  ["/orders/create", "/orders", false],
  ["/orders/create", "/orders/create", true],
])("日常路由 %s 對導覽 %s 的選取狀態為 %s", (pathname, href, expected) => {
  expect(isNavigationActive(pathname, href)).toBe(expected);
});
test("全站主要入口為建立日常訂單", () => {
  expect(navigationItems.map((item) => item.href)).toEqual([
    "/",
    "/groups",
    "/orders",
    "/orders/create",
  ]);
});

test("團購插畫保留原十個素材圖層", () => {
  const html = renderToStaticMarkup(<HeroIllustration />);
  expect((html.match(/<img\b/g) ?? []).length).toBe(10);
  expect(html).toContain('src="/images/hero/group-card.png"');
  expect(html).toContain('src="/images/hero/shopping-bag.png"');
});

test("手機導覽依序提供首頁、訂單、歷史及團購入口", () => {
  expect(mobileNavigationItems.map((item) => item.href)).toEqual([
    "/",
    "/orders",
    "/history",
    "/groups",
  ]);
});
