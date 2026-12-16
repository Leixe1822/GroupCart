/**
 * 導覽列的項目清單，以及判斷目前頁面屬於哪個項目的規則。
 */

export const navigationItems = [
  { href: "/", label: "首頁" },
  { href: "/groups", label: "探索團購" },
  { href: "/orders", label: "我的訂單" },
  { href: "/orders/create", label: "建立訂單" },
];

/** 手機獨立提供歷史入口，其餘項目沿用共用導覽資料。 */
export const mobileNavigationItems = [
  navigationItems[0],
  navigationItems[2],
  { href: "/history", label: "歷史紀錄" },
  navigationItems[1],
];

/** 判斷導覽項目是否要顯示為「目前頁面」；子頁面會歸屬到對應的上層項目。 */
export function isNavigationActive(pathname: string, href: string): boolean {
  if (href === "/orders/create") return pathname === href || pathname.startsWith(`${href}/`);
  if (href === "/orders")
    return (
      pathname === "/history" ||
      pathname === href ||
      (pathname.startsWith("/orders/") && !pathname.startsWith("/orders/create"))
    );
  if (href === "/groups") {
    return pathname === href || (pathname.startsWith(`${href}/`) && pathname !== "/groups/create");
  }

  return pathname === href;
}

/** 工作台既有入口，桌面側欄與手機 Drawer 共用。 */
export const workspaceItems = [
  { href: "/orders", label: "總覽" },
  { href: "/orders/create", label: "建立訂單" },
  { href: "/history", label: "歷史紀錄" },
  { href: "/orders/manage", label: "訂單管理" },
  { href: "/groups/calculator", label: "優惠試算" },
  { href: "/groups/split", label: "組合拆分" },
];
