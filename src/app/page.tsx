/**
 * 首頁（/）：日常訂購主視覺、分類入口、進行中與最近訂單、功能介紹及團購入口。
 */

import { Box, Typography } from "@mui/material";
import LinkRounded from "@mui/icons-material/LinkRounded";
import SummarizeRounded from "@mui/icons-material/SummarizeRounded";
import PaymentsRounded from "@mui/icons-material/PaymentsRounded";
import NorthEastRounded from "@mui/icons-material/NorthEastRounded";
import DailyHeroSection from "@/components/home/daily-hero-section";
import CategoryCard from "@/components/home/category-card";
import FeatureCard from "@/components/home/feature-card";
import SectionHeading from "@/components/shared/section-heading";
import HomeOrders from "@/components/orders/home-orders";
import RouteButton from "@/components/route-button";

const sectionStyle = { my: "30px" };

export default function HomePage() {
  return (
    <>
      <DailyHeroSection />
      <Box component="section" aria-labelledby="categories-title" sx={sectionStyle}>
        <SectionHeading id="categories-title" title="今天想一起訂什麼？" />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              md: "repeat(4, minmax(0, 1fr))",
            },
            gap: "14px",
          }}
        >
          <CategoryCard category="drink" />
          <CategoryCard category="lunch" />
          <CategoryCard category="tea" />
          <CategoryCard category="other" />
        </Box>
      </Box>
      <HomeOrders />
      <Box
        component="section"
        aria-labelledby="features-title"
        sx={{ ...sectionStyle, display: { xs: "none", md: "block" } }}
      >
        <SectionHeading id="features-title" title="讓集體訂購變得更簡單" />
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
            },
            gap: "14px",
          }}
        >
          <FeatureCard icon={<LinkRounded />} title="分享連結" description="把訂購連結貼到群組" />
          <FeatureCard
            icon={<SummarizeRounded />}
            title="自動彙整"
            description="品項、客製化與金額一目了然"
          />
          <FeatureCard
            icon={<PaymentsRounded />}
            title="收款管理"
            description="記錄每位同事的付款狀態"
          />
        </Box>
      </Box>
      <HomeOrders isHistory />
      <Box
        component="section"
        sx={{
          bgcolor: "accent.main",
          borderRadius: "14px",
          p: "20px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="caption" color="textSecondary" component="p">
            GROUP BUYING
          </Typography>
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            想找人一起拼單？
          </Typography>
          <Typography>一起分享好物，享受團購優惠。</Typography>
        </Box>
        <RouteButton href="/groups" variant="outlined" size="small" endIcon={<NorthEastRounded />}>
          探索團購
        </RouteButton>
      </Box>
    </>
  );
}
