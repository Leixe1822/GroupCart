"use client";

/**
 * 訂單管理頁的菜單照片區塊：發起人查看縮圖，並在對話框中新增或移除照片。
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
  Typography,
} from "@mui/material";
import GroupImageUploader from "@/components/groups/group-image-uploader";
import { compressImage, MAX_MENU_IMAGES, MAX_MENU_SOURCE_BYTES } from "@/lib/groupImages";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import MenuPhotos from "./menu-photos";

export default function MenuPhotosEditor({
  orderId,
  storeName,
  images,
  canEdit,
}: {
  orderId: string;
  storeName: string;
  images: string[];
  canEdit: boolean;
}) {
  const { updateMenuImages, isLoading } = useDailyOrderStore();
  const [isOpen, setIsOpen] = useState(false);
  // 編輯中的草稿；按下「儲存」前不影響訂單
  const [draftImages, setDraftImages] = useState<string[]>([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [message, setMessage] = useState("");

  function openDialog() {
    setDraftImages(images);
    setMessage("");
    setIsOpen(true);
  }

  function closeDialog() {
    if (!isLoading) setIsOpen(false);
  }

  async function saveImages() {
    const isSaved = await updateMenuImages(orderId, draftImages);
    if (!isSaved) {
      setMessage(useDailyOrderStore.getState().error ?? "目前正在處理，請稍後再試");

      return;
    }

    setIsOpen(false);
  }

  return (
    <Box component="section" aria-label="菜單照片" sx={{ mt: "20px" }}>
      <MenuPhotos images={images} storeName={storeName} />
      {images.length === 0 && (
        <Typography variant="caption" color="textSecondary" component="p" sx={{ mb: "10px" }}>
          尚未上傳菜單照片
        </Typography>
      )}
      {canEdit && (
        <Button variant="outlined" size="small" disabled={isLoading} onClick={openDialog}>
          編輯照片
        </Button>
      )}

      <Dialog open={isOpen} onClose={closeDialog} aria-labelledby="menu-photos-editor-title">
        <DialogTitle id="menu-photos-editor-title">編輯菜單照片</DialogTitle>
        <DialogContent>
          <GroupImageUploader
            images={draftImages}
            onChange={setDraftImages}
            maxImages={MAX_MENU_IMAGES}
            processFile={compressImage}
            hasCover={false}
            maxFileBytes={MAX_MENU_SOURCE_BYTES}
            onBusyChange={setIsProcessingImages}
          />
          {message && (
            <Alert severity="error" sx={{ mt: "12px" }}>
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
            disabled={isLoading || isProcessingImages}
            onClick={() => void saveImages()}
          >
            儲存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
