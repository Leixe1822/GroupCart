import type { Metadata } from "next";
import DesignSystemPreview from "./design-system-preview";

export const metadata: Metadata = {
  title: "品牌視覺規範｜GroupCart",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return <DesignSystemPreview />;
}
