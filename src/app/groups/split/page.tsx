import type { Metadata } from "next";
import BundleSplit from "@/components/groups/bundle-split";

export const metadata: Metadata = { title: "組合商品拆分｜GroupCart" };
export default function SplitPage() { return <BundleSplit />; }
