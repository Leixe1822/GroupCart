/**
 * 依訂單分類顯示對應圖示（飲料、便當、下午茶、其他）。
 */

import LocalCafeRounded from "@mui/icons-material/LocalCafeRounded";
import LunchDiningRounded from "@mui/icons-material/LunchDiningRounded";
import CakeRounded from "@mui/icons-material/CakeRounded";
import ShoppingBagRounded from "@mui/icons-material/ShoppingBagRounded";
import type { DailyCategory } from "@/types/dailyOrder";

export default function CategoryIcon({ category }: { category: DailyCategory }) {
  const icons = {
    drink: LocalCafeRounded,
    lunch: LunchDiningRounded,
    tea: CakeRounded,
    other: ShoppingBagRounded,
  };
  const Icon = icons[category];

  return <Icon aria-hidden="true" fontSize="inherit" />;
}
