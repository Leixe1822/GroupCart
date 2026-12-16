"use client";

/**
 * 訂單進行中編輯菜單的對話框：已有人點過的品項鎖定，其餘品項可新增、修改或移除。
 * 開啟時才掛載，因此每次都從訂單目前的菜單開始編輯。
 */

import { useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from "@mui/material";
import { getOrderedProductIds } from "@/lib/dailyOrderValidation";
import { getMenuDraftError, menuDraftFromProducts, resolveMenuProducts } from "@/lib/menuDraft";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import type { DailyOrder } from "@/types/dailyOrder";
import MenuEditor from "./menu-editor";

export default function EditMenuDialog({
  order,
  onClose,
}: {
  order: DailyOrder;
  onClose: () => void;
}) {
  const { updateMenu, isLoading } = useDailyOrderStore();
  const [draft, setDraft] = useState(() => menuDraftFromProducts(order.products));
  const [message, setMessage] = useState("");

  const lockedProductIds = getOrderedProductIds(order);

  function closeDialog() {
    if (!isLoading) onClose();
  }

  async function saveMenu() {
    const menuError = getMenuDraftError(draft);
    if (menuError) {
      setMessage(menuError);

      return;
    }

    // 新增的共用群組會套用到整份菜單；鎖定品項一律送回原內容，不受影響
    const products = resolveMenuProducts(draft).map((product) =>
      lockedProductIds.includes(product.id)
        ? (order.products.find((item) => item.id === product.id) ?? product)
        : product,
    );
    const isSaved = await updateMenu(order.id, products);
    if (!isSaved) {
      setMessage(useDailyOrderStore.getState().error ?? "目前正在處理，請稍後再試");

      return;
    }

    onClose();
  }

  return (
    <Dialog
      open
      onClose={closeDialog}
      aria-labelledby="edit-menu-title"
      // 全站對話框預設寬 490px，品項表格與選項需要較大的空間
      slotProps={{ paper: { sx: { maxWidth: 720 } } }}
    >
      <DialogTitle id="edit-menu-title">編輯菜單</DialogTitle>
      <DialogContent>
        <MenuEditor
          draft={draft}
          category={order.category}
          lockedProductIds={lockedProductIds}
          onChange={(next) => {
            setDraft(next);
            setMessage("");
          }}
        />
      </DialogContent>
      {/* 內容可捲動，錯誤放在捲動區外，按下儲存時一定看得到 */}
      {message && (
        <Alert severity="error" sx={{ mx: "20px", mt: "12px" }}>
          {message}
        </Alert>
      )}
      <DialogActions>
        <Button disabled={isLoading} onClick={closeDialog}>
          取消
        </Button>
        <Button variant="contained" disabled={isLoading} onClick={() => void saveMenu()}>
          儲存
        </Button>
      </DialogActions>
    </Dialog>
  );
}
