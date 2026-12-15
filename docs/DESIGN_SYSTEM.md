# 視覺設計細節

記錄 `/design-system` 原始主題與團購主視覺動畫的規格。正式頁面（V2.2）的版面與尺寸見 [UI V2.2 版面規範](UI_LAYOUT.md)。

## Design System（`/design-system`）

以下 Token、字體與元件設定只適用於 `/design-system`。V2.2 頁面使用 `orderingTheme.ts`，顏色、圓角與尺寸不同。

### Theme Token

所有品牌設定集中於 `src/theme/theme.ts`，頁面優先使用 `sx` 的語意 Token（例如 `bgcolor: "accent.main"`、`color: "primary.dark"`），需要複合樣式時透過 `useTheme()` 讀取。

| Token                             | 色碼／用途                                                 |
| --------------------------------- | ---------------------------------------------------------- |
| `palette.primary.main`            | `#E94C35`，品牌識別與裝飾                                  |
| `palette.primary.dark`            | `#B83222`，主要按鈕、文字連結與價格                        |
| `palette.primary.contrastText`    | `#171717`，番茄紅底專用文字色                              |
| `palette.secondary.main`          | `#75B9E3`，次要按鈕與優惠進度                              |
| `palette.accent.main`             | `#C5E3F5`，資訊區塊與主視覺                                |
| `palette.background.default`      | `#FFF9F0`，奶油白頁面背景                                  |
| `palette.background.paper`        | `#FFFFFF`，商品卡片與表單                                  |
| `palette.text.primary`／`divider` | `#292929`，主要文字與邊框                                  |
| `palette.text.secondary`          | `#666666`，輔助文字                                        |
| `palette.success.main`            | `#276344`，成功                                            |
| `palette.warning.main`            | `#805000`，警示                                            |
| `palette.error.main`              | `#B42332`，錯誤                                            |
| `palette.info.main`               | `#245D7D`，資訊與焦點外框                                  |
| `palette.action`                  | 懸停、選取、焦點、停用文字與停用背景；停用背景為 `#DDD8D0` |
| `brand.hardShadow`                | 炭黑色、向右下偏移 4px 的硬陰影                            |
| `brand.focusRing`                 | 3px 深天空藍焦點外框，另留 3px 間距                        |

主要按鈕使用深番茄紅底與白字，懸停色為主題集中設定的 `#A12B1D`。品牌番茄紅不直接搭配白色小字，也不搭配一般炭黑小字。

### 字體、尺寸與互動

- 字體依序使用本機的 Noto Sans TC、PingFang TC、Microsoft JhengHei、系統無襯線字體；不在建置或執行時下載字體。未安裝 Noto Sans TC 的裝置會使用備援字體，尚未隨專案附帶字型檔。
- `h1` 至 `h6` 使用 800 字重；`h1`、`h2` 以流動字級適應窄螢幕。內文行高為 1.8／1.7，輔助文字為 13px。視覺字級與 HTML 標題層級分開設定，避免預覽產生多個一級標題。
- 價格使用 `h3` 或 `h4`、`primary.dark` 與等寬數字，單位保留內文字級。
- 全站容器使用 MUI `lg` 最大寬度（1200px），手機左右各 16px，`sm` 以上各 32px；展示網格從單欄開始，使用 MUI Breakpoints 切換。
- 卡片圓角為 16px，按鈕採膠囊形；按鈕、圖示按鈕與導覽連結至少有 44px 高的觸控範圍。
- 滑鼠懸停使用輕量色彩與陰影轉換；`prefers-reduced-motion` 會關閉動畫與轉場，載入狀態仍有文字提示。

### 共用元件設定

透過 Theme 的 `defaultProps` 與 `styleOverrides` 統一設定，沒有為 MUI 元件額外建立包裝元件。

| 元件                     | 共用設定                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| Button、IconButton       | 膠囊按鈕、觸控範圍、懸停、鍵盤焦點、停用狀態；主要按鈕使用可讀的深紅白字                              |
| Card、Paper              | 白色表面、圓角與外框；Card 使用硬陰影，Paper 預設無陰影                                               |
| Chip                     | 粗體、狀態文字、圖示與邊框；可點擊標籤保留觸控高度                                                    |
| TextField、OutlinedInput | 預設滿寬、白色背景、標籤、錯誤邊框、焦點外框與停用背景                                                |
| LinearProgress           | 天空藍填色、淺藍軌道、無邊框與陰影的純色膠囊形，數值更新使用 350ms 過渡；展示頁另提供數字及可存取名稱 |
| Dialog                   | 深色邊框、硬陰影、適應窄螢幕寬度，保留 MUI 焦點管理與 Escape 關閉行為                                 |
| Alert                    | 白色外框樣式、狀態圖示與繁體中文說明                                                                  |
| Tooltip、Divider         | 深色提示框與分隔線                                                                                    |

## 原團購動畫與素材限制

### 動畫規格

| 圖層         | 動畫                                 | 週期／延遲      |
| ------------ | ------------------------------------ | --------------- |
| background   | 靜止                                 | 無              |
| group-card   | 上下浮動 4px                         | 5 秒／0 秒      |
| milk         | 左右旋轉 3 度                        | 6.8 秒／-1.4 秒 |
| snack        | 上下浮動 5px                         | 5.8 秒／-2.1 秒 |
| saving-badge | 旋轉 2 度、縮放至 1.025              | 7.4 秒／-0.8 秒 |
| shopping-bag | 左右搖晃 1.5 度                      | 8 秒／-3 秒     |
| tomato       | 間歇彈跳，最高 4px                   | 6.4 秒／-2.5 秒 |
| members      | 上下浮動 3px                         | 7 秒／-1.8 秒   |
| sparkles     | 透明度在 0.6 至 1 間緩慢變化         | 5.4 秒／-0.6 秒 |
| shadow       | 配合主卡片縮放至 0.96、透明度至 0.85 | 5 秒／0 秒      |

只改變 transform 與 opacity，不改變版面尺寸。減少動態效果時關閉全部動畫，保留外層構圖與自然靜止姿勢。沒有新增動畫套件。

### 素材檢查與限制

已讀取全部十一張圖片並檢查尺寸、Alpha 通道及非透明範圍。十個圖層都有透明背景，`design-reference/hero/original.png`（構圖參考圖）的 Alpha 全為不透明。素材保留各自的裁切比例，沒有為了定位而拉伸圖片。

背景、陰影及部分物件邊緣可見零星彩色殘邊、雜點或淺色邊緣；部分非透明內容接近檔案邊界。這些是原素材的去背殘留，直接裁切或統一清除低透明度像素可能損傷細線與柔邊，因此目前保留原檔，尚未做像素精修。若需乾淨的近距離展示，仍需要更完整的透明素材或逐張精修。

圖層素材與原稿並非完全相同的裁切與形狀，例如背景形狀、成員卡片傾角及星星排列有差異；本次依原稿的相對關係定位，不重新繪圖補齊。素材在移動時的交疊、去背殘邊及小螢幕可讀性仍需實機確認。
