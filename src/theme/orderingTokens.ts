/**
 * UI V2.2 定稿樣板的色票。
 * 與 `theme.ts` 分開保存，且不標記為客戶端模組，讓 Server Component 也能直接取值。
 */
export const orderingColors = {
  background: "#fcf7ee",
  paper: "#ffffff",
  ink: "#272727",
  muted: "#746e65",
  red: "#b52e20",
  redHover: "#97251a",
  blue: "#c4e2ef",
  line: "#e5dfd5",
  fieldLine: "#d5d0c7",
  focus: "#245d7d",
  sidebar: "#f1e9dc",
  iconTile: "#e8d4bd",
  notice: "#f0ece5",
  dark: "#302b27",
  darkMuted: "#e5d9c9",
  darkAmount: "#bde2f3",
  darkLine: "#766a61",
  choice: "#fff8f4",
  pill: "#f1e9e3",
  track: "#eee9e2",
  bar: "#6bb5da",
};

/** 樣板以純色區分四種分類，僅用於首頁分類卡片。 */
export const categoryBackgrounds = {
  drink: "#c4e2ef",
  lunch: "#f5e5cc",
  tea: "#f8e4de",
  other: "#e8ebdf",
};

/** 狀態標籤的底色與文字色。 */
export const tagTones = {
  success: { backgroundColor: "#e2efdc", color: "#386044" },
  warning: { backgroundColor: "#f8ead4", color: "#7d5520" },
  neutral: { backgroundColor: "#eee9e2", color: "#5f594f" },
};
