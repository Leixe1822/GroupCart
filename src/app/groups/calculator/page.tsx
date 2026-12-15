/**
 * 優惠試算頁（/groups/calculator）：輸入金額與優惠規則，即時算出每人應付多少。
 */

import type { Metadata } from "next";
import DiscountCalculator from "@/components/groups/discount-calculator";

export const metadata: Metadata = { title: "智慧團購試算｜GroupCart" };

export default function CalculatorPage() {
  return <DiscountCalculator />;
}
