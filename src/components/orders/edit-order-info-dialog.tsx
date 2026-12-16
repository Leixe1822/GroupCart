"use client";

/**
 * 編輯訂單基本資料的對話框：名稱、店家、發起人名字、截單時間與備註。
 * 開啟時才掛載，因此每次都從訂單目前的內容開始編輯。
 */

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import Field from "@/components/shared/field";
import { getOrderInfoError } from "@/lib/dailyOrderValidation";
import { toLocalInputValue } from "@/lib/deadline";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import type { DailyOrder } from "@/types/dailyOrder";

export default function EditOrderInfoDialog({
  order,
  onClose,
}: {
  order: DailyOrder;
  onClose: () => void;
}) {
  const { updateInfo, isLoading } = useDailyOrderStore();
  const [info, setInfo] = useState(() => ({
    name: order.name,
    // 舊訂單沒有發起人名字時，先帶入參與暱稱；都沒有就留空讓發起人填寫
    hostName:
      order.hostName ??
      order.participants.find((member) => member.id === order.hostId)?.nickname ??
      "",
    storeName: order.storeName,
    deadline: toLocalInputValue(new Date(order.deadline)),
    note: order.note,
  }));
  const [message, setMessage] = useState("");

  function closeDialog() {
    if (!isLoading) onClose();
  }

  async function saveInfo() {
    const infoError = getOrderInfoError(info);
    if (infoError) {
      setMessage(infoError);

      return;
    }

    const isSaved = await updateInfo(order.id, {
      ...info,
      deadline: new Date(info.deadline).toISOString(),
    });
    if (!isSaved) {
      setMessage(useDailyOrderStore.getState().error ?? "目前正在處理，請稍後再試");

      return;
    }

    onClose();
  }

  return (
    <Dialog open onClose={closeDialog} aria-labelledby="edit-order-info-title">
      <DialogTitle id="edit-order-info-title">編輯訂單</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            display: "grid",
            columnGap: "14px",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
          }}
        >
          <Field label="訂單名稱 *">
            <TextField
              required
              value={info.name}
              onChange={(event) => setInfo({ ...info, name: event.target.value })}
            />
          </Field>
          <Field label="你的名字（發起人）*">
            <TextField
              required
              value={info.hostName}
              placeholder="例如：Lexie"
              onChange={(event) => setInfo({ ...info, hostName: event.target.value })}
              slotProps={{ htmlInput: { maxLength: 40 } }}
            />
          </Field>
          <Field label="店家名稱 *">
            <TextField
              required
              value={info.storeName}
              onChange={(event) => setInfo({ ...info, storeName: event.target.value })}
            />
          </Field>
          <Field label="截單時間 *">
            <TextField
              required
              type="datetime-local"
              value={info.deadline}
              onChange={(event) => setInfo({ ...info, deadline: event.target.value })}
            />
          </Field>
        </Box>
        <Field label="訂單備註">
          <TextField
            multiline
            minRows={3}
            value={info.note}
            onChange={(event) => setInfo({ ...info, note: event.target.value })}
          />
        </Field>
        {message && <Alert severity="error">{message}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button disabled={isLoading} onClick={closeDialog}>
          取消
        </Button>
        <Button variant="contained" disabled={isLoading} onClick={() => void saveInfo()}>
          儲存
        </Button>
      </DialogActions>
    </Dialog>
  );
}
