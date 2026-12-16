"use client";

/**
 * V2.2 正式頁面使用的 MUI 主題：字體、斷點與各元件樣式。
 */

import { createTheme } from "@mui/material/styles";
import type {} from "./theme";
import { orderingColors as colors } from "./orderingTokens";

const focusRing = `3px solid ${colors.focus}`;

const focusVisible = { outline: focusRing, outlineOffset: 2 };

/** V2.2 頁面主題。既有 Design System 主題只供 `/design-system` 使用，兩者互不覆寫。 */
const orderingTheme = createTheme({
  brand: { hardShadow: "none", focusRing },
  // 對應樣板的 440px 與 800px media query，讓 sx 的斷點可直接還原定稿 RWD。
  breakpoints: { values: { xs: 0, sm: 441, md: 801, lg: 1200, xl: 1536 } },
  palette: {
    primary: { main: colors.red, dark: colors.red, contrastText: colors.paper },
    secondary: { main: colors.bar, dark: colors.focus, contrastText: colors.ink },
    accent: { main: colors.blue, contrastText: colors.ink },
    background: { default: colors.background, paper: colors.paper },
    text: { primary: colors.ink, secondary: colors.muted, disabled: colors.muted },
    divider: colors.line,
    success: { main: "#386044" },
    warning: { main: "#7d5520" },
    error: { main: "#b42332" },
    info: { main: colors.focus },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Noto Sans TC", system-ui, sans-serif',
    h1: { fontSize: 29, fontWeight: 700, lineHeight: 1.55 },
    h2: { fontSize: 22, fontWeight: 700, lineHeight: 1.55 },
    h3: { fontSize: 16, fontWeight: 700, lineHeight: 1.55 },
    body1: { fontSize: 15, lineHeight: 1.55 },
    body2: { fontSize: 13, lineHeight: 1.55 },
    // 樣板的小字位於 15px 內文行內，行高維持 15 × 1.55。
    caption: { fontSize: 12.5, lineHeight: "23.25px" },
    button: { fontSize: 15, fontWeight: 650, textTransform: "none", lineHeight: 1.55 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // 定稿採瀏覽器預設字體平滑；CssBaseline 預設會讓中文字重偏細。
        html: { WebkitFontSmoothing: "auto", MozOsxFontSmoothing: "auto" },
        body: { overflowWrap: "anywhere" },
        a: { color: colors.red },
        ":focus-visible": focusVisible,
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animation: "none !important",
            transition: "none !important",
            scrollBehavior: "auto !important",
          },
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: ({ theme }) => ({
          paddingLeft: 18,
          paddingRight: 18,
          [theme.breakpoints.up("sm")]: { paddingLeft: 18, paddingRight: 18 },
          [theme.breakpoints.up("md")]: { paddingLeft: 24, paddingRight: 24 },
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true, disableRipple: true },
      styleOverrides: {
        root: {
          minWidth: 0,
          minHeight: 42,
          flexShrink: 0,
          borderRadius: 10,
          padding: "10px 17px",
          whiteSpace: "nowrap",
          "&.Mui-focusVisible": focusVisible,
        },
        contained: { border: "1px solid transparent" },
        outlined: {
          backgroundColor: colors.paper,
          borderColor: colors.ink,
          color: colors.ink,
          "&:hover": { backgroundColor: colors.notice, borderColor: colors.ink },
        },
        text: {
          minHeight: 0,
          padding: "6px 0",
          "&:hover": { backgroundColor: "transparent", textDecoration: "none", opacity: 0.75 },
        },
        endIcon: { marginLeft: 3, marginRight: -2, "& > *:nth-of-type(1)": { fontSize: 16 } },
        sizeSmall: { minHeight: 32, padding: "5px 11px", fontSize: 13 },
      },
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: { borderColor: colors.red, "&:hover": { backgroundColor: colors.redHover } },
        },
        { props: { variant: "text", size: "small" }, style: { padding: "5px 0" } },
        {
          props: { variant: "outlined", color: "error" },
          style: { color: "#b42332", borderColor: "#b42332" },
        },
      ],
    },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          font: "inherit",
          minHeight: 42,
          borderRadius: 8,
          backgroundColor: colors.paper,
          "&.Mui-focused": focusVisible,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: colors.muted },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.focus,
            borderWidth: 1,
          },
        },
        notchedOutline: { borderColor: colors.fieldLine },
        multiline: { padding: 0 },
        input: {
          height: "auto",
          boxSizing: "border-box",
          minHeight: 42,
          padding: "10px 12px",
          "&:focus-visible": { outline: "none" },
          // 多行輸入以列數計算高度，不可再套用單行的最小高度。
          "textarea&": { minHeight: 0 },
          "&::placeholder": { color: colors.muted, opacity: 1 },
        },
      },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 8, borderRadius: 8, backgroundColor: colors.track },
        bar: { borderRadius: 8, backgroundColor: colors.bar },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 0, borderBottom: `1px solid ${colors.line}`, margin: "12px 0" },
        list: { gap: 6 },
        indicator: { backgroundColor: colors.red },
      },
    },
    MuiTab: {
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: {
          minWidth: 0,
          minHeight: 0,
          padding: "10px 12px",
          lineHeight: 1.55,
          borderBottom: "2px solid transparent",
          color: colors.muted,
          fontSize: 15,
          fontWeight: 400,
          "&.Mui-selected": { color: colors.red, fontWeight: 700 },
          "&.Mui-focusVisible": { outline: focusRing, outlineOffset: -3 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: "11px 8px",
          borderColor: colors.line,
          fontSize: 14,
          lineHeight: 1.55,
          whiteSpace: "nowrap",
          "&:last-child": { textAlign: "right" },
        },
        head: { color: colors.muted, fontSize: 12, fontWeight: 600 },
      },
    },
    MuiDialog: {
      defaultProps: { fullWidth: true, maxWidth: false },
      styleOverrides: {
        paper: {
          maxWidth: 490,
          margin: 20,
          width: "calc(100% - 40px)",
          maxHeight: "90vh",
          border: `1px solid ${colors.line}`,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: { root: { fontSize: 16, fontWeight: 700, padding: "20px 20px 10px" } },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: "0 20px" } } },
    MuiDialogActions: { styleOverrides: { root: { padding: 20, gap: 8, flexWrap: "wrap" } } },
    MuiAlert: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: {
          backgroundColor: colors.paper,
          borderRadius: 10,
          padding: "4px 14px",
          alignItems: "center",
        },
        message: { minWidth: 0 },
      },
    },
  },
});

export default orderingTheme;
