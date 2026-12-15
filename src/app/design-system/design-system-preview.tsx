"use client";

/**
 * 品牌視覺規範的展示內容：色票、字體、按鈕、卡片、表單與各種狀態，只使用固定的虛構資料。
 */

import { useState } from "react";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AddRounded from "@mui/icons-material/AddRounded";
import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import ScheduleRounded from "@mui/icons-material/ScheduleRounded";
import LockOutlined from "@mui/icons-material/LockOutlined";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";

const sectionStyle = { display: "grid", gap: 3, minWidth: 0 };

const gridStyle = {
  display: "grid",
  gridTemplateColumns: {
    xs: "minmax(0, 1fr)",
    sm: "repeat(2, minmax(0, 1fr))",
  },
  gap: 3,
};

const headingVariants = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

export default function DesignSystemPreview() {
  const theme = useTheme();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasPreviewError, setHasPreviewError] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [previewMessage, setPreviewMessage] = useState("尚未執行展示操作。");

  const swatches = [
    {
      name: "番茄紅",
      token: "primary.main",
      color: theme.palette.primary.main,
      use: "品牌識別、重點裝飾",
      text: theme.palette.primary.contrastText,
    },
    {
      name: "深番茄紅",
      token: "primary.dark",
      color: theme.palette.primary.dark,
      use: "主要操作、連結及價格",
      text: theme.palette.common.white,
    },
    {
      name: "天空藍",
      token: "secondary.main",
      color: theme.palette.secondary.main,
      use: "次要操作、優惠進度",
      text: theme.palette.text.primary,
    },
    {
      name: "淺天空藍",
      token: "accent.main",
      color: theme.palette.accent.main,
      use: "資訊區塊、主視覺",
      text: theme.palette.text.primary,
    },
    {
      name: "奶油白",
      token: "background.default",
      color: theme.palette.background.default,
      use: "全站背景",
      text: theme.palette.text.primary,
    },
    {
      name: "純白",
      token: "background.paper",
      color: theme.palette.background.paper,
      use: "卡片、表單",
      text: theme.palette.text.primary,
    },
    {
      name: "炭黑",
      token: "text.primary / divider",
      color: theme.palette.text.primary,
      use: "主要文字、邊框",
      text: theme.palette.common.white,
    },
    {
      name: "暖灰",
      token: "text.secondary",
      color: theme.palette.text.secondary,
      use: "輔助文字",
      text: theme.palette.common.white,
    },
    {
      name: "森林綠",
      token: "success.main",
      color: theme.palette.success.main,
      use: "成功與已完成",
      text: theme.palette.success.contrastText,
    },
    {
      name: "琥珀棕",
      token: "warning.main",
      color: theme.palette.warning.main,
      use: "提醒與等待",
      text: theme.palette.warning.contrastText,
    },
    {
      name: "莓果紅",
      token: "error.main",
      color: theme.palette.error.main,
      use: "錯誤與失敗",
      text: theme.palette.error.contrastText,
    },
    {
      name: "深天空藍",
      token: "info.main",
      color: theme.palette.info.main,
      use: "資訊、焦點外框",
      text: theme.palette.info.contrastText,
    },
  ];

  return (
    <Stack spacing={{ xs: 5, md: 7 }} sx={{ mt: 4 }}>
      <Paper
        variant="outlined"
        component="section"
        sx={{ p: { xs: 3, sm: 5 }, bgcolor: "accent.main", boxShadow: theme.brand.hardShadow }}
      >
        <Chip label="品牌設計實驗室 · 第三階段" sx={{ mb: 3, bgcolor: "background.paper" }} />
        <Typography variant="h1">一起買，剛剛好。</Typography>
        <Typography variant="h5" component="p" sx={{ mt: 2 }}>
          GroupCart 品牌視覺規範
        </Typography>
        <Typography sx={{ mt: 2, maxWidth: 640 }}>
          智慧共享購物，讓好東西一起分享。番茄紅的活力、天空藍的親切，搭配簡單俐落的復古線條。
        </Typography>
        <Typography variant="body2" sx={{ mt: 3 }}>
          此頁僅供開發確認視覺；所有商品、價格與進度均為虛構，不會建立訂單。
        </Typography>
      </Paper>

      <Box component="section" aria-labelledby="colors-title" sx={sectionStyle}>
        <Typography id="colors-title" variant="h2">
          01 色彩與用途
        </Typography>
        <Box
          sx={{
            ...gridStyle,
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
            },
          }}
        >
          {swatches.map((swatch) => (
            <Paper key={swatch.token} variant="outlined" sx={{ overflow: "hidden" }}>
              <Box
                sx={{
                  bgcolor: swatch.color,
                  color: swatch.text,
                  p: 3,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <Typography sx={{ fontWeight: 800 }}>{swatch.name}</Typography>
                <Typography variant="body2">{swatch.color}</Typography>
              </Box>
              <Box sx={{ p: 2 }}>
                <Typography variant="caption" component="p">
                  {swatch.token}
                </Typography>
                <Typography variant="body2">{swatch.use}</Typography>
              </Box>
            </Paper>
          ))}
        </Box>
        <Alert severity="info">
          主要按鈕使用深番茄紅與白字。品牌番茄紅搭配深色文字；狀態同時提供文字與圖示。
        </Alert>
      </Box>

      <Box component="section" aria-labelledby="type-title" sx={sectionStyle}>
        <Typography id="type-title" variant="h2">
          02 字體層級
        </Typography>
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={2}>
            {headingVariants.map((variant) => (
              <Typography key={variant} variant={variant} component="p">
                {variant} 分享日常的美好
              </Typography>
            ))}
            <Divider />
            <Typography variant="body1">
              內文一：只買需要的數量，和大家一起享受購物的樂趣。
            </Typography>
            <Typography variant="body2">
              內文二：每份商品、優惠條件與結算資訊，都應清楚易讀。
            </Typography>
            <Typography variant="caption" color="text.secondary">
              輔助說明：價格與數量僅供視覺展示。
            </Typography>
            <Typography variant="button">按鈕文字：一起分享</Typography>
            <Typography
              variant="h3"
              component="p"
              color="primary.dark"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              NT$ 240{" "}
              <Typography component="span" variant="body2" color="text.secondary">
                ／件
              </Typography>
            </Typography>
          </Stack>
        </Paper>
      </Box>

      <Box component="section" aria-labelledby="buttons-title" sx={sectionStyle}>
        <Typography id="buttons-title" variant="h2">
          03 按鈕與互動
        </Typography>
        <Typography color="text.secondary">
          滑鼠移入檢查懸停樣式，按 Tab 檢查焦點外框；操作只會更新此頁展示訊息。
        </Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setPreviewMessage("已點選主要操作，未建立團購。")}
          >
            主要操作
          </Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => setPreviewMessage("已點選次要操作。")}
          >
            次要操作
          </Button>
          <Button variant="outlined" onClick={() => setPreviewMessage("已點選外框按鈕。")}>
            外框按鈕
          </Button>
          <Button onClick={() => setPreviewMessage("已點選文字按鈕。")}>文字按鈕</Button>
          <Button variant="contained" disabled>
            暫時無法操作
          </Button>
          <Button variant="contained" loading>
            正在處理
          </Button>
          <Tooltip title={isSaved ? "取消收藏展示" : "收藏展示"}>
            <IconButton
              aria-label="收藏展示"
              aria-pressed={isSaved}
              onClick={() => setIsSaved(!isSaved)}
              sx={{
                bgcolor: isSaved ? "accent.main" : "background.paper",
                border: 1,
                borderColor: "divider",
              }}
            >
              <FavoriteBorderRounded />
            </IconButton>
          </Tooltip>
        </Stack>
        <Typography role="status" variant="body2">
          {previewMessage}
        </Typography>
      </Box>

      <Box component="section" aria-labelledby="card-title" sx={sectionStyle}>
        <Typography id="card-title" variant="h2">
          04 團購標籤與商品卡片
        </Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 2 }}>
          <Chip icon={<ShoppingBagOutlined />} label="開放參團" color="secondary" />
          <Chip icon={<ScheduleRounded />} label="等待成團" color="warning" />
          <Chip icon={<CheckCircleOutlineRounded />} label="已完成結算" color="success" />
          <Chip icon={<LockOutlined />} label="已截止" variant="outlined" />
        </Stack>
        <Box sx={gridStyle}>
          <Card>
            <Box
              sx={{
                bgcolor: "accent.main",
                minHeight: 180,
                display: "grid",
                placeItems: "center",
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <ShoppingBagOutlined aria-hidden="true" sx={{ fontSize: 80 }} />
            </Box>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                虛構商品 · 日常選物
              </Typography>
              <Typography variant="h5" component="h3" sx={{ mt: 1 }}>
                週末分享・燕麥脆餅
              </Typography>
              <Typography sx={{ my: 2 }}>六入分享組，一人一份，分享剛剛好的快樂。</Typography>
              <Typography
                variant="h4"
                component="p"
                color="primary.dark"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                NT$ 240{" "}
                <Typography variant="body2" component="span" color="text.secondary">
                  ／份
                </Typography>
              </Typography>
            </CardContent>
            <CardActions sx={{ p: 2, pt: 0 }}>
              <Button fullWidth variant="contained" onClick={() => setIsDialogOpen(true)}>
                查看展示說明
              </Button>
            </CardActions>
          </Card>
          <Paper variant="outlined" sx={{ p: 3, alignSelf: "start" }}>
            <Typography variant="h6" component="h3">
              一起湊，優惠更近一點
            </Typography>
            <Typography id="discount-progress-label" sx={{ mt: 2, mb: 1 }}>
              展示進度：已認購 6／10 份（60%）
            </Typography>
            <LinearProgress
              variant="determinate"
              value={60}
              aria-labelledby="discount-progress-label"
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              還差 4 份達到展示門檻。此數字為固定範例，未執行優惠計算。
            </Typography>
          </Paper>
        </Box>
      </Box>

      <Box component="section" aria-labelledby="form-title" sx={sectionStyle}>
        <Typography id="form-title" variant="h2">
          05 表單欄位
        </Typography>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Box sx={gridStyle}>
            <TextField
              id="preview-name"
              label="團購名稱"
              placeholder="例如：週末點心分享團"
              helperText="請填寫容易辨識的名稱，此欄位不會儲存。"
            />
            <TextField
              id="preview-error"
              label="認購數量"
              defaultValue="0"
              error
              helperText="錯誤：認購數量至少需要 1 份。"
            />
            <TextField
              id="preview-disabled"
              label="團購編號"
              value="展示資料"
              disabled
              helperText="此欄位暫時無法編輯。"
            />
            <TextField
              id="preview-note"
              label="備註"
              multiline
              minRows={2}
              helperText="可輸入多行文字，僅供外觀展示。"
            />
          </Box>
        </Paper>
      </Box>

      <Box component="section" aria-labelledby="states-title" sx={sectionStyle}>
        <Typography id="states-title" variant="h2">
          06 載入、空白與錯誤
        </Typography>
        <Box sx={gridStyle}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography role="status">正在載入商品，請稍候……</Typography>
            <Box aria-hidden="true">
              <Skeleton height={120} />
              <Skeleton width="60%" />
              <Skeleton />
            </Box>
          </Paper>
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center" }}>
            <ShoppingBagOutlined aria-hidden="true" sx={{ fontSize: 48 }} />
            <Typography variant="h6" component="h3">
              還沒有團購
            </Typography>
            <Typography color="text.secondary">未來建立的團購會出現在這裡。</Typography>
          </Paper>
        </Box>
        {hasPreviewError ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={() => setHasPreviewError(false)}>
                重試展示
              </Button>
            }
          >
            <AlertTitle>載入失敗</AlertTitle>這是模擬錯誤，可按重試切換成功提示。
          </Alert>
        ) : (
          <Alert
            severity="success"
            action={
              <Button color="inherit" onClick={() => setHasPreviewError(true)}>
                重設展示
              </Button>
            }
          >
            展示重試成功，未發送網路請求。
          </Alert>
        )}
      </Box>

      <Box component="section" aria-labelledby="feedback-title" sx={sectionStyle}>
        <Typography id="feedback-title" variant="h2">
          07 提示與對話框
        </Typography>
        <Alert severity="success">
          <AlertTitle>操作成功</AlertTitle>展示資料已準備完成。
        </Alert>
        <Alert severity="warning">
          <AlertTitle>請留意截止時間</AlertTitle>參團前請確認商品與數量。
        </Alert>
        <Alert severity="info">
          <AlertTitle>共享購物小提醒</AlertTitle>只認購需要的份量，讓分享更輕鬆。
        </Alert>
        <Button
          variant="outlined"
          sx={{ alignSelf: "start" }}
          onClick={() => setIsDialogOpen(true)}
        >
          開啟對話框展示
        </Button>
      </Box>
      <Divider />
      <Typography variant="caption" color="text.secondary">
        GroupCart · 品牌設計實驗室。保留插畫與貼紙的位置，讓內容成為視覺主角。
      </Typography>
      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        aria-labelledby="preview-dialog-title"
        aria-describedby="preview-dialog-description"
      >
        <DialogTitle id="preview-dialog-title">一起分享，從這裡開始</DialogTitle>
        <DialogContent>
          <DialogContentText id="preview-dialog-description">
            這是對話框外觀與鍵盤操作展示，不會送出訂單。可按 Escape 或下方按鈕關閉。
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDialogOpen(false)}>返回預覽</Button>
          <Button variant="contained" onClick={() => setIsDialogOpen(false)}>
            了解了
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
