/**
 * 首頁主視覺區塊：標語、說明與「建立訂單」等按鈕。
 */

import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import HeroLayout from "@/components/layout/hero-layout";
import RouteButton from "@/components/route-button";
import DailyHeroIllustration from "./daily-hero-illustration";

export default function DailyHeroSection() {
  return (
    <HeroLayout
      eyebrow="少一點混亂，多一點效率"
      headline={
        <>
          一起訂，
          <br />
          剛剛好。
        </>
      }
      description="從辦公室午餐到下午茶，告別混亂的 LINE 接龍。大家一起訂，GroupCart 幫你整理。"
      caption="適合公司飲料、便當、下午茶與多人共同訂購。"
      actions={
        <>
          <RouteButton href="/orders/create" variant="contained" endIcon={<NorthEastRounded />}>
            建立訂單
          </RouteButton>
          <RouteButton href="/orders#join-order" variant="outlined" color="inherit">
            加入訂單
          </RouteButton>
        </>
      }
      illustration={<DailyHeroIllustration />}
      illustrationMaxWidth={620}
      desktopTopSpacing={48}
    />
  );
}
