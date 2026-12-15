"use client";

import { useState } from "react";
import { Alert, TextField } from "@mui/material";

interface CopyState {
  message: string;
  manualText: string | null;
}

/** 剪貼簿需要安全連線與權限；失敗時改為顯示可手動選取的文字，而不是只回報錯誤。 */
export function useCopy() {
  const [state, setState] = useState<CopyState | null>(null);

  async function copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      setState({ message, manualText: null });
    } catch {
      setState({ message: "無法存取剪貼簿，請手動選取下方文字複製。", manualText: text });
    }
  }
  const feedback = state && (
    <Alert
      severity={state.manualText === null ? "success" : "info"}
      onClose={() => setState(null)}
      sx={{ my: "12px", "& .MuiAlert-message": { width: "100%" } }}
    >
      {state.message}
      {state.manualText !== null && (
        <TextField
          multiline
          value={state.manualText}
          slotProps={{ htmlInput: { readOnly: true, "aria-label": "可手動複製的內容" } }}
          sx={{ mt: 1 }}
        />
      )}
    </Alert>
  );

  return { copy, feedback };
}
