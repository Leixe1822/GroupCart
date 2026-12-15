"use client";

/**
 * 原始品牌 Design System 主題，只給 /design-system 頁面使用。
 */

import { createTheme } from "@mui/material/styles";

const colors = {
  primary: "#E94C35",
  primaryDark: "#B83222",
  brandInk: "#171717",
  secondary: "#75B9E3",
  accent: "#C5E3F5",
  background: "#FFF9F0",
  surface: "#FFFFFF",
  text: "#292929",
  muted: "#666666",
  success: "#276344",
  warning: "#805000",
  error: "#B42332",
  info: "#245D7D",
  disabled: "#DDD8D0",
  hover: "#A12B1D",
};

// 自訂 Token 只補足 MUI 尚未涵蓋的品牌語意。
declare module "@mui/material/styles" {
  interface Palette {
    accent: Palette["primary"];
  }
  interface PaletteOptions {
    accent?: PaletteOptions["primary"];
  }
  interface Theme {
    brand: { hardShadow: string; focusRing: string };
  }
  interface ThemeOptions {
    brand?: { hardShadow: string; focusRing: string };
  }
}

const focusRing = `3px solid ${colors.info}`;

const hardShadow = `4px 4px 0 ${colors.text}`;

const focusVisible = { outline: focusRing, outlineOffset: 3 };

const heading = { fontWeight: 800, lineHeight: 1.3, letterSpacing: "-0.02em" };

const theme = createTheme({
  brand: { hardShadow, focusRing },
  palette: {
    primary: { main: colors.primary, dark: colors.primaryDark, contrastText: colors.brandInk },
    secondary: { main: colors.secondary, dark: colors.info, contrastText: colors.text },
    accent: { main: colors.accent, contrastText: colors.text },
    background: { default: colors.background, paper: colors.surface },
    text: { primary: colors.text, secondary: colors.muted, disabled: colors.muted },
    divider: colors.text,
    success: { main: colors.success, contrastText: colors.surface },
    warning: { main: colors.warning, contrastText: colors.surface },
    error: { main: colors.error, contrastText: colors.surface },
    info: { main: colors.info, contrastText: colors.surface },
    action: {
      hover: "rgba(41, 41, 41, 0.06)",
      selected: colors.accent,
      focus: "rgba(36, 93, 125, 0.16)",
      disabled: colors.muted,
      disabledBackground: colors.disabled,
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif',
    h1: { ...heading, fontSize: "clamp(2.25rem, 6vw, 3.5rem)" },
    h2: { ...heading, fontSize: "clamp(1.75rem, 4vw, 2.5rem)" },
    h3: { ...heading, fontSize: "2rem" },
    h4: { ...heading, fontSize: "1.75rem" },
    h5: { ...heading, fontSize: "1.5rem" },
    h6: { ...heading, fontSize: "1.125rem" },
    subtitle1: { fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.6 },
    subtitle2: { fontSize: "0.875rem", fontWeight: 700, lineHeight: 1.6 },
    body1: { fontSize: "1rem", lineHeight: 1.8 },
    body2: { fontSize: "0.875rem", lineHeight: 1.7 },
    caption: { fontSize: "0.8125rem", lineHeight: 1.6 },
    button: { fontWeight: 700, textTransform: "none", lineHeight: 1.5 },
    overline: { fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { overflowWrap: "anywhere" },
        a: { color: colors.primaryDark, textUnderlineOffset: "0.2em" },
        ":focus-visible": focusVisible,
        nav: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 },
        "nav a": { display: "inline-flex", alignItems: "center", minHeight: 44 },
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
      defaultProps: { maxWidth: "lg" },
      styleOverrides: {
        root: ({ theme }) => ({
          paddingLeft: theme.spacing(2),
          paddingRight: theme.spacing(2),
          [theme.breakpoints.up("sm")]: {
            paddingLeft: theme.spacing(4),
            paddingRight: theme.spacing(4),
          },
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 999,
          padding: "10px 24px",
          transition: "background-color 150ms ease, box-shadow 150ms ease",
          "&.Mui-focusVisible": focusVisible,
          "&.Mui-disabled": {
            color: colors.muted,
            backgroundColor: colors.disabled,
            boxShadow: "none",
          },
        },
        contained: {
          border: `1px solid ${colors.text}`,
          boxShadow: `2px 2px 0 ${colors.text}`,
          "&:hover": { boxShadow: hardShadow },
          "&.MuiButton-colorPrimary:not(.Mui-disabled)": {
            backgroundColor: colors.primaryDark,
            color: colors.surface,
            "&:hover": { backgroundColor: colors.hover },
          },
          "&.MuiButton-colorSecondary:not(.Mui-disabled):hover": { backgroundColor: colors.accent },
        },
        outlined: {
          borderWidth: 1,
          "&:hover": { backgroundColor: colors.accent },
          "&.MuiButton-colorPrimary:not(.Mui-disabled)": {
            color: colors.primaryDark,
            borderColor: colors.primaryDark,
          },
          "&.MuiButton-colorSecondary:not(.Mui-disabled)": {
            color: colors.info,
            borderColor: colors.info,
          },
        },
        text: {
          "&.MuiButton-colorPrimary:not(.Mui-disabled)": { color: colors.primaryDark },
          "&.MuiButton-colorSecondary:not(.Mui-disabled)": { color: colors.info },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { borderColor: colors.text },
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { boxShadow: hardShadow } },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          border: "1px solid",
          borderColor: "currentColor",
          "&.Mui-focusVisible": focusVisible,
        },
        clickable: { minHeight: 44 },
      },
    },
    MuiTextField: { defaultProps: { variant: "outlined", fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: colors.text },
          "&.Mui-focused": { outline: focusRing, outlineOffset: 3 },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: colors.info },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.error,
            borderWidth: 2,
          },
          "&.Mui-disabled": { backgroundColor: colors.disabled },
        },
        notchedOutline: { borderColor: colors.muted },
        input: { padding: "16px" },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          "&.Mui-focused": { color: colors.info },
          "&.Mui-error": { color: colors.error },
        },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 0 } } },
    MuiLinearProgress: {
      defaultProps: { color: "secondary" },
      styleOverrides: {
        root: {
          height: 12,
          borderRadius: 999,
          backgroundColor: colors.accent,
          border: 0,
          boxShadow: "none",
        },
        bar: {
          borderRadius: 999,
          backgroundColor: colors.secondary,
          border: 0,
          boxShadow: "none",
          transition: "transform 350ms ease",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        },
      },
    },
    MuiDialog: {
      defaultProps: { fullWidth: true, maxWidth: "sm" },
      styleOverrides: {
        paper: {
          border: `1px solid ${colors.text}`,
          boxShadow: hardShadow,
          margin: 24,
          width: "calc(100% - 48px)",
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: 24, gap: 8, flexWrap: "wrap" } },
    },
    MuiAlert: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          borderColor: "currentColor",
          alignItems: "center",
        },
        message: { minWidth: 0 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          color: colors.text,
          "&:hover": { backgroundColor: colors.accent },
          "&.Mui-focusVisible": focusVisible,
        },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: {
        tooltip: {
          backgroundColor: colors.text,
          color: colors.surface,
          fontSize: "0.8125rem",
          padding: "8px 12px",
        },
        arrow: { color: colors.text },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: colors.text } } },
  },
});

export default theme;
