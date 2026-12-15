import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "@mui/material/styles";
import { expect, test, vi } from "vitest";
import theme from "@/theme/theme";
import OrderRow from "@/components/orders/order-row";
import OrderDashboard from "@/components/orders/order-dashboard";
import OrderModeSelector from "@/components/orders/order-mode-selector";
import CategoryCard from "@/components/home/category-card";
import { CreateOrderWizard } from "@/components/orders/create-order-form";
import { CreateGroupWizard } from "@/components/groups/create-group-form";
import { ParticipantOrder } from "@/components/orders/order-detail";
import { resolveMenuProducts } from "@/lib/menuDraft";
import { parseOrderCode } from "@/lib/orderLink";
import { builtInMenuTemplates } from "@/mocks/menuTemplates";
import { isNavigationActive } from "@/components/layout/navigation";
import type { DailyOrder, DailyLine } from "@/types/dailyOrder";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const line: DailyLine = {
  id: "line-1",
  productId: "tea",
  memberId: "guest",
  quantity: 2,
  selections: {},
  note: "分袋",
  productName: "紅茶",
  basePrice: 3500,
  selectedOptions: [],
  unitPrice: 3500,
  status: "active",
};

const order: DailyOrder = {
  id: "daily-1",
  mode: "daily",
  visibility: "private",
  hostId: "host",
  name: "下午茶訂單",
  storeName: "茶店",
  category: "drink",
  deadline: "2099-01-01T00:00:00Z",
  note: "",
  status: "open",
  products: [],
  participants: [
    { id: "guest", nickname: "小林", paymentStatus: "unpaid" },
    { id: "host", nickname: "小王", paymentStatus: "paid" },
  ],
  lines: [
    line,
    { ...line, id: "line-2", memberId: "host", quantity: 1 },
    { ...line, id: "cancelled", quantity: 99, status: "cancelled" },
  ],
};

const render = (element: ReactNode) =>
  renderToStaticMarkup(<ThemeProvider theme={theme}>{element}</ThemeProvider>);

test("訂單清單列呈現有效數量與金額，不加入成團進度條或大型圖片", () => {
  const html = render(<OrderRow order={order} currentMemberId="guest" />);
  expect(html).toContain("下午茶訂單｜茶店");
  expect(html).toContain("2 人參與・3 件");
  expect(html).toContain("截單");
  expect(html).toContain("訂購中");
  expect(html).toContain("NT$105");
  expect(html).toContain('href="/orders/daily-1"');
  expect(html).not.toContain('role="progressbar"');
  expect(html).not.toContain("<img");
});

test("發起人從清單直接進入管理頁", () => {
  expect(render(<OrderRow order={order} currentMemberId="host" />)).toContain(
    'href="/orders/daily-1/manage"',
  );
});

test("歷史紀錄只有發起人顯示再次開單入口", () => {
  expect(render(<OrderRow order={order} currentMemberId="host" isHistory />)).toContain("再次開單");
  const guestHtml = render(<OrderRow order={order} currentMemberId="guest" isHistory />);
  expect(guestHtml).not.toContain("再次開單");
  expect(guestHtml).toContain("查看");
});

test("Dashboard 以實際有效明細與付款狀態呈現四項統計", () => {
  const html = render(
    <OrderDashboard order={order} isLoading={false} canChangePayment onPaymentChange={() => {}} />,
  );
  expect(html).toContain("參與人數");
  expect(html).toContain("2 人");
  expect(html).toContain("3 件");
  expect(html).toContain("NT$105");
  expect(html).toContain("尚未收款");
  expect(html).toContain("NT$70");
  expect((html.match(/role="tab"/g) ?? []).length).toBe(3);
  expect(html).toContain('aria-controls="panel-participants"');
  expect(html).toContain('role="tabpanel"');
  expect(html).toContain("小林");
  expect(html).toContain("分袋");
});

test("模式頁預設日常訂購，保留兩個有名稱的選擇與下一步", () => {
  const html = render(<OrderModeSelector category="lunch" />);
  expect(html).toContain("建立新訂單");
  expect(html).toContain('role="radiogroup"');
  expect(html).toMatch(/<input[^>]*checked=""[^>]*value="daily"/);
  expect(html).toContain('aria-label="團購拼單"');
  expect(html).toContain("下一步");
});

test.each(["drink", "lunch", "tea", "other"] as const)(
  "分類 %s 直接進入預選分類的日常表單",
  (category) => {
    expect(render(<CategoryCard category={category} />)).toContain(
      `href="/orders/create/daily?category=${category}"`,
    );
  },
);

test("日常建立子頁維持建立訂單導覽選取", () => {
  expect(isNavigationActive("/orders/create/daily", "/orders/create")).toBe(true);
  expect(isNavigationActive("/orders/create/daily", "/orders")).toBe(false);
});

const drinkTemplate = builtInMenuTemplates[0];

const menuOrder: DailyOrder = {
  ...order,
  products: resolveMenuProducts(drinkTemplate),
  participants: [],
  lines: [],
};

test("菜單設定以點餐樣式呈現共用群組，編輯欄位預設收合", () => {
  const html = render(<CreateOrderWizard initialCategory="drink" initialStep={1} />);
  for (const text of [
    "飲料品項",
    "杯型",
    "甜度",
    "冰量",
    "額外加料",
    "大杯 +$10",
    "備註（點餐介面預覽）",
  ])
    expect(html).toContain(text);
  expect((html.match(/編輯選項：/g) ?? []).length).toBe(4);
  expect(html).not.toContain("群組名稱");
  expect((html.match(/type="checkbox"/g) ?? []).length).toBe(3);
  for (const text of ["使用常用範本", "批次貼上", "上傳菜單圖片", "新增品項"])
    expect(html).toContain(text);
});

test("便當分類重用相同架構，不出現飲料選項", () => {
  const html = render(<CreateOrderWizard initialCategory="lunch" initialStep={1} />);
  expect(html).toContain("便當品項");
  expect(html).toContain("飯量");
  expect(html).not.toContain("甜度");
});

test("日常建立流程第三步為確認，不要求優惠或成團門檻", () => {
  const html = render(<CreateOrderWizard initialCategory="drink" initialStep={2} />);
  expect(html).toContain("確認並建立");
  expect(html).not.toContain("免運門檻");
});

test("團購第三步預設不顯示優惠欄位，需要時再開啟", () => {
  const html = render(<CreateGroupWizard initialStep={2} />);
  expect(html).toContain("這次有滿額免運、滿額折扣或運費要分攤");
  for (const text of ["未達門檻運費", "滿額折扣門檻", "運費分攤方式"])
    expect(html).not.toContain(text);
});

test("團購商品預設為一般商品，只需填單價", () => {
  const html = render(<CreateGroupWizard initialStep={1} />);
  expect(html).toContain("單價 *");
  expect(html).toContain("數量上限（件）");
  expect(html).not.toContain("整組優惠價");
});

test("參與者點餐帶入發起人預設值並即時計價", () => {
  const html = render(
    <ParticipantOrder order={menuOrder} status="open" isHost={false} memberId="guest" />,
  );
  expect(html).toContain("茶店飲料訂購");
  expect(html).toContain("NT$75");
  expect(html).toContain("加入訂單");
  expect(html).not.toContain("已送出的訂購");
  const closedHtml = render(
    <ParticipantOrder order={menuOrder} status="closed" isHost={false} memberId="guest" />,
  );
  expect(closedHtml).toContain("訂單已截止或結束");
  expect(closedHtml).not.toContain("加入訂單");
});

test.each([
  ["abc-123", "abc-123"],
  [" https://example.com/orders/abc-123 ", "abc-123"],
  ["/orders/abc-123/manage?x=1", "abc-123"],
  ["", null],
  ["../../evil", null],
  ["https://example.com/other", null],
])("分享連結「%s」解析為 %s", (input, expected) => {
  expect(parseOrderCode(input)).toBe(expected);
});
