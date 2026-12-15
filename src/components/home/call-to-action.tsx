import { Paper, Typography } from "@mui/material";
import RouteButton from "@/components/route-button";

export default function CallToAction() {
  return (
    <Paper
      component="section"
      aria-labelledby="action-title"
      sx={{
        bgcolor: "accent.main",
        textAlign: "center",
        px: 3,
        py: { xs: 5, md: 7 },
        mt: 7,
      }}
    >
      <Typography variant="h2" id="action-title">好東西，值得一起分享。</Typography>
      <Typography sx={{ mt: 2, mb: 3 }}>從一個想分享的好物開始，想像下一次一起買的日常。</Typography>
      <RouteButton href="/groups/create" variant="contained">建立團購</RouteButton>
      <Typography variant="caption" component="p" sx={{ mt: 2 }}>開團功能規劃中，先看看我們準備的位置。</Typography>
    </Paper>
  );
}
