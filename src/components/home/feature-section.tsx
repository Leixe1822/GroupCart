import { Box, Chip, Typography } from "@mui/material";
import CallSplitRounded from "@mui/icons-material/CallSplitRounded";
import LocalOfferOutlined from "@mui/icons-material/LocalOfferOutlined";
import BalanceRounded from "@mui/icons-material/BalanceRounded";

const features = [
  {
    title: "商品共享拆分",
    description: "只購買自己需要的份量。大包裝的好選擇，也能輕鬆分享。",
    status: "參團介面規劃中",
    icon: CallSplitRounded,
  },
  {
    title: "動態優惠計算",
    description: "依照團購進度計算優惠，讓每一步認購，都更接近理想價格。",
    status: "優惠引擎規劃中",
    icon: LocalOfferOutlined,
  },
  {
    title: "條件式參團與公平結算",
    description: "依照參團條件及實際認購內容計算金額，讓每一份分享都有清楚的依據。",
    status: "條件判定與結算規劃中",
    icon: BalanceRounded,
  },
];

export default function FeatureSection() {
  return (
    <Box component="section" aria-labelledby="features-title" sx={{ py: { xs: 5, md: 8 } }}>
      <Typography variant="h2" id="features-title">不只是一起買，更是剛好需要。</Typography>
      <Typography sx={{ color: "text.secondary", mt: 2 }}>我們正在打造的共享購物體驗。</Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" },
          gap: 4,
          mt: 5,
        }}
      >
        {features.map(({ title, description, status, icon: Icon }) => (
          <Box key={title}>
            <Box sx={{ display: "inline-flex", p: 2, bgcolor: "accent.main", borderRadius: "50%", mb: 2 }}>
              <Icon aria-hidden="true" />
            </Box>
            <Typography variant="h6" component="h3">{title}</Typography>
            <Typography sx={{ mt: 1, mb: 2 }}>{description}</Typography>
            <Chip size="small" label={status} variant="outlined" />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
