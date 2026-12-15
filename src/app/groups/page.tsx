/**
 * 團購列表頁（/groups）：團購主視覺與可搜尋、可分類的團購清單。
 */

import HeroSection from "@/components/home/hero-section";
import FeaturedGroups from "@/components/home/featured-groups";

export default function GroupsPage() {
  return (
    <>
      <HeroSection />
      <FeaturedGroups />
    </>
  );
}
