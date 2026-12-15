/**
 * 組合商品拆分頁（/groups/split）：試算多人分買一組商品時各自要付的錢。
 */

import type { Metadata } from "next";
import BundleSplit from "@/components/groups/bundle-split";

export const metadata: Metadata = { title: "組合商品拆分｜GroupCart" };

export default function SplitPage() {
  return <BundleSplit />;
}
