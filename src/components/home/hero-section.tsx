/**
 * 團購頁主視覺區塊：標語、說明與探索、開團按鈕。
 */

import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import HeroLayout from "@/components/layout/hero-layout";
import RouteButton from "@/components/route-button";
import HeroIllustration from "./hero-illustration";

export default function HeroSection() {
  return (
    <HeroLayout
      eyebrow="少一點囤貨，多一點分享"
      headline={
        <>
          一起買，
          <br />
          剛剛好。
        </>
      }
      description="不必為了優惠買太多，找到一起分享的人，讓每一筆購物更划算。"
      caption="一起分享好物，享受團購優惠。"
      actions={
        <>
          <RouteButton
            href="/groups#featured-title"
            variant="contained"
            endIcon={<NorthEastRounded />}
          >
            探索團購
          </RouteButton>
          <RouteButton href="/groups/create" variant="outlined" color="inherit">
            建立團購
          </RouteButton>
        </>
      }
      illustration={<HeroIllustration />}
      illustrationMaxWidth={500}
    />
  );
}
