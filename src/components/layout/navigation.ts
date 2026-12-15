export const navigationItems = [
  { href: "/", label: "首頁" },
  { href: "/groups", label: "探索團購" },
  { href: "/orders", label: "我的訂單" },
  { href: "/orders/create", label: "建立訂單" },
];

export function isNavigationActive(pathname: string, href: string): boolean {
  if (href === "/orders/create") return pathname === href || pathname.startsWith(`${href}/`);
  if (href === "/orders") return pathname === "/history" || pathname === href || (pathname.startsWith("/orders/") && !pathname.startsWith("/orders/create"));
  if (href === "/groups") {
    return pathname === href || (
      pathname.startsWith(`${href}/`) && pathname !== "/groups/create"
    );
  }
  return pathname === href;
}
