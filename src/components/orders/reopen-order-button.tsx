"use client";

/**
 * 「再次開單」按鈕：沿用舊訂單的菜單，設定新的截止時間後建立新訂單。
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  MenuItem,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import Field from "@/components/shared/field";
import { getDeadlineError, getDefaultDeadline } from "@/lib/deadline";
import { useDailyOrderStore } from "@/store/dailyOrderStore";

export default function ReopenOrderButton({
  orderId,
  size = "medium",
  asMenuItem = false,
  onOpen,
}: {
  orderId: string;
  asMenuItem?: boolean;
  onOpen?: () => void;
  size?: "small" | "medium";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const { reopen, isLoading } = useDailyOrderStore();
  const router = useRouter();

  function openDialog() {
    setMessage("");
    setDeadline(getDefaultDeadline(new Date()));
    setIsOpen(true);
    onOpen?.();
  }

  return (
    <>
      {asMenuItem ? (
        <MenuItem onClick={openDialog}>再次開單</MenuItem>
      ) : (
        <Button variant="outlined" size={size} onClick={openDialog}>
          再次開單
        </Button>
      )}
      <Dialog
        open={isOpen}
        onClose={() => {
          if (!isLoading) setIsOpen(false);
        }}
        aria-labelledby={`reopen-${orderId}`}
      >
        <DialogTitle id={`reopen-${orderId}`}>沿用菜單再次開單</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 3 }}>
            新訂單不會複製原本的參與者、付款狀態及訂購明細。
          </Alert>
          <Field label="新截止時間（裝置當地時間）">
            <TextField
              type="datetime-local"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </Field>
          {message && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={isLoading} onClick={() => setIsOpen(false)}>
            取消
          </Button>
          <Button
            variant="contained"
            disabled={isLoading}
            onClick={async () => {
              const deadlineError = getDeadlineError(deadline, new Date());
              if (deadlineError) {
                setMessage(deadlineError);

                return;
              }
              const id = await reopen(orderId, new Date(deadline).toISOString());
              if (!id) {
                setMessage(useDailyOrderStore.getState().error ?? "目前正在處理，請稍後再試");

                return;
              }
              setIsOpen(false);
              router.push(`/orders/${id}/manage`);
            }}
          >
            建立新訂單
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
