/** 日常與團購建立流程的共用步驟、操作列與預覽。 */
"use client";

import type { FormEvent, ReactNode } from "react";
import { Box, Button, ButtonBase, Typography } from "@mui/material";
import { orderingColors } from "@/theme/orderingTokens";
import Panel from "./panel";
import RouteButton from "@/components/route-button";

interface WizardLayoutProps {
  title: string;
  steps: string[];
  currentStep: number;
  onStepChange: (step: number) => void;
  onSubmit: () => void;
  submitLabel: string;
  isSubmitting: boolean;
  /** 步驟內容還在處理（例如壓縮照片）時，暫停「下一步」與送出。 */
  isBusy?: boolean;
  error: ReactNode;
  preview: ReactNode;
  children: ReactNode;
}

/** 日常與團購建立流程共用的三步驟版面；各步驟驗證由呼叫端在切換時執行。 */
export default function WizardLayout({
  title,
  steps,
  currentStep,
  onStepChange,
  onSubmit,
  submitLabel,
  isSubmitting,
  isBusy = false,
  error,
  preview,
  children,
}: WizardLayoutProps) {
  const isLastStep = currentStep === steps.length - 1;

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", my: "28px" }}>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        {title}
      </Typography>
      <Typography variant="caption" color="textSecondary">
        分步完成，避免一頁塞滿欄位。
      </Typography>
      <Box
        component="ol"
        aria-label="建立步驟"
        sx={{
          display: "flex",
          gap: { xs: "5px", sm: "10px" },
          my: "22px",
          p: 0,
          listStyle: "none",
        }}
      >
        {steps.map((label, index) => {
          const isActive = index === currentStep;

          return (
            <Box component="li" key={label} sx={{ flex: 1, minWidth: 0 }}>
              <ButtonBase
                disableRipple
                onClick={() => onStepChange(index)}
                aria-current={isActive ? "step" : undefined}
                sx={{
                  width: "100%",
                  height: "100%",
                  justifyContent: "flex-start",
                  alignItems: "flex-end",
                  textAlign: "left",
                  py: "8px",
                  fontSize: { xs: 12, sm: 15 },
                  lineHeight: 1.55,
                  borderBottom: 2,
                  borderColor: isActive ? "primary.main" : "divider",
                  color: isActive ? "primary.main" : "text.secondary",
                  fontWeight: isActive ? 700 : 400,
                  "&.Mui-focusVisible": {
                    outline: `3px solid ${orderingColors.focus}`,
                    outlineOffset: 2,
                  },
                }}
              >
                {index + 1}　{label}
              </ButtonBase>
            </Box>
          );
        })}
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: "20px",
          alignItems: "start",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(240px, 1fr)" },
        }}
      >
        <Panel>
          <Box
            component="form"
            noValidate
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              if (isLastStep) onSubmit();
              else onStepChange(currentStep + 1);
            }}
          >
            {children}
            {error}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column-reverse", md: "row" },
                justifyContent: "space-between",
                gap: "12px",
                mt: "18px",
                "& .MuiButton-root": { minHeight: 44 },
              }}
            >
              {currentStep > 0 ? (
                <Button variant="outlined" onClick={() => onStepChange(currentStep - 1)}>
                  上一步
                </Button>
              ) : (
                <RouteButton href="/orders/create" variant="outlined">
                  取消
                </RouteButton>
              )}
              <Button type="submit" variant="contained" disabled={isSubmitting || isBusy}>
                {isLastStep ? submitLabel : "下一步"}
              </Button>
            </Box>
          </Box>
        </Panel>
        <Box
          component="aside"
          aria-label="即時預覽"
          sx={{
            position: { md: "sticky" },
            top: 18,
            bgcolor: orderingColors.dark,
            color: "#fff",
            borderRadius: "14px",
            p: "20px",
            minWidth: 0,
          }}
        >
          {preview}
        </Box>
      </Box>
    </Box>
  );
}

const darkNoteStyle = {
  mt: "15px",
  fontSize: 12,
  color: "#45382d",
  bgcolor: orderingColors.notice,
  px: "12px",
  py: "9px",
  borderRadius: "8px",
};

/** 深色預覽卡：內容皆由目前草稿推導。 */
export function WizardPreview({
  typeLabel,
  name,
  details,
  counts,
  note,
}: {
  typeLabel: string;
  name: string;
  details: string[];
  counts: [string, string][];
  note: string;
}) {
  return (
    <>
      <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
        訂單預覽
      </Typography>
      <Typography variant="caption" component="p" sx={{ color: orderingColors.darkMuted }}>
        {typeLabel}
      </Typography>
      <Typography variant="h2" component="p" sx={{ mb: "14px" }}>
        {name}
      </Typography>
      {details.map((detail) => (
        <Typography key={detail}>{detail}</Typography>
      ))}
      <Box
        component="dl"
        sx={{ borderTop: `1px solid ${orderingColors.darkLine}`, mt: "15px", mb: 0, pt: "8px" }}
      >
        {counts.map(([label, value]) => (
          <Box
            key={label}
            sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
          >
            <Box component="dt" sx={{ fontSize: 12.5, color: orderingColors.darkMuted }}>
              {label}
            </Box>
            <Box component="dd" sx={{ m: 0, fontWeight: 700 }}>
              {value}
            </Box>
          </Box>
        ))}
      </Box>
      <Box sx={darkNoteStyle}>{note}</Box>
    </>
  );
}
