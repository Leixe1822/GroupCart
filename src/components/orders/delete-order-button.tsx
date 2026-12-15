"use client";

/**
 * 「刪除」按鈕：發起人刪除已結束的歷史訂單，刪除前會先跳出確認視窗。
 */

import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useDailyOrderStore } from "@/store/dailyOrderStore";

export default function DeleteOrderButton({
  orderId,
  orderName,
}: {
  orderId: string;
  orderName: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const { removeOrder, isLoading } = useDailyOrderStore();

  const titleId = `delete-${orderId}`;

  function openDialog() {
    setMessage("");
    setIsOpen(true);
  }

  function closeDialog() {
    // 刪除進行中不允許關閉，避免使用者以為已取消
    if (!isLoading) setIsOpen(false);
  }

  async function confirmDelete() {
    const isDeleted = await removeOrder(orderId);

    if (!isDeleted) {
      setMessage(useDailyOrderStore.getState().error ?? "目前正在處理，請稍後再試");

      return;
    }

    setIsOpen(false);
  }

  return (
    <>
      <Button
        variant="outlined"
        color="error"
        size="small"
        aria-label={`刪除訂單：${orderName}`}
        onClick={openDialog}
      >
        刪除
      </Button>

      <Dialog open={isOpen} onClose={closeDialog} aria-labelledby={titleId}>
        <DialogTitle id={titleId}>刪除歷史訂單</DialogTitle>
        <DialogContent>
          <DialogContentText>
            確定要刪除「{orderName}」嗎？訂單明細與付款紀錄會一併刪除，無法復原。
          </DialogContentText>
          {message && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={isLoading} onClick={closeDialog}>
            取消
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={isLoading}
            onClick={() => void confirmDelete()}
          >
            確定刪除
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
