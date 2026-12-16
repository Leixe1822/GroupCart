"use client";

/**
 * 上傳照片：可預覽與移除。團購商品照片（5 張，第一張為封面）與
 * 日常訂單菜單照片（3 張，先壓縮）共用這個元件。
 */

import { useState } from "react";
import Image from "next/image";
import { Alert, Box, Button, IconButton, Typography } from "@mui/material";
import AddPhotoAlternateRounded from "@mui/icons-material/AddPhotoAlternateRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import {
  ALLOWED_IMAGE_TYPES,
  getImageFileError,
  MAX_GROUP_IMAGES,
  MAX_IMAGE_BYTES,
  readImageAsDataUrl,
} from "@/lib/groupImages";

const THUMBNAIL_SIZE = 96;

export default function GroupImageUploader({
  images,
  onChange,
  maxImages = MAX_GROUP_IMAGES,
  processFile = readImageAsDataUrl,
  hasCover = true,
  maxFileBytes = MAX_IMAGE_BYTES,
  onBusyChange,
}: {
  images: string[];
  onChange: (images: string[]) => void;
  /** 張數上限。 */
  maxImages?: number;
  /** 把檔案轉成要存的字串；菜單照片傳入壓縮函式。 */
  processFile?: (file: Blob) => Promise<string>;
  /** 是否把第一張標成封面。 */
  hasCover?: boolean;
  /** 原始檔案大小上限；會壓縮的照片可以放寬。 */
  maxFileBytes?: number;
  /** 照片開始讀取或壓縮時傳 true，結束（含失敗）時傳 false；呼叫端用來暫停送出，避免漏存照片。 */
  onBusyChange?: (busy: boolean) => void;
}) {
  const [message, setMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const remainingSlots = maxImages - images.length;
  const isFull = remainingSlots <= 0;

  let addButtonLabel = "新增照片";
  if (isProcessing) addButtonLabel = "處理中…";
  else if (isFull) addButtonLabel = "已達上限";

  function changeProcessing(isBusy: boolean) {
    setIsProcessing(isBusy);
    onBusyChange?.(isBusy);
  }

  /** 檢查並讀取選到的檔案；不合格或超過上限的檔案會略過，並告訴使用者原因。 */
  async function addFiles(fileList: FileList | null) {
    if (!fileList) return;

    const files = Array.from(fileList);
    const errors: string[] = [];

    if (files.length > remainingSlots) {
      errors.push(`最多 ${maxImages} 張，已略過多出的 ${files.length - remainingSlots} 張`);
    }

    const validFiles = files.slice(0, remainingSlots).filter((file) => {
      const fileError = getImageFileError(file, maxFileBytes);
      if (fileError) errors.push(`${file.name}：${fileError}`);

      return fileError === null;
    });

    changeProcessing(true);
    try {
      const dataUrls = await Promise.all(validFiles.map(processFile));
      onChange([...images, ...dataUrls]);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "圖片讀取失敗");
    } finally {
      changeProcessing(false);
    }

    setMessage(errors.join("；"));
  }

  function removeImage(index: number) {
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
    setMessage("");
  }

  return (
    <Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
        {images.map((image, index) => (
          <Box
            key={`${index}-${image.slice(-12)}`}
            sx={{
              position: "relative",
              width: THUMBNAIL_SIZE,
              height: THUMBNAIL_SIZE,
              borderRadius: "10px",
              overflow: "hidden",
              border: 1,
              borderColor: "divider",
            }}
          >
            <Image
              src={image}
              alt={`商品照片 ${index + 1}`}
              fill
              unoptimized
              style={{ objectFit: "cover" }}
            />

            {hasCover && index === 0 && (
              <Box
                component="span"
                sx={{
                  position: "absolute",
                  left: 6,
                  bottom: 6,
                  px: "6px",
                  borderRadius: "6px",
                  fontSize: 12,
                  bgcolor: "rgba(0, 0, 0, 0.6)",
                  color: "#fff",
                }}
              >
                封面
              </Box>
            )}

            <IconButton
              size="small"
              disabled={isProcessing}
              aria-label={`移除第 ${index + 1} 張照片`}
              onClick={() => removeImage(index)}
              sx={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 28,
                height: 28,
                minWidth: 28,
                minHeight: 28,
                bgcolor: "rgba(255, 255, 255, 0.9)",
                "&:hover": { bgcolor: "#fff" },
              }}
            >
              <CloseRounded fontSize="small" />
            </IconButton>
          </Box>
        ))}

        <Button
          component="label"
          variant="outlined"
          disabled={isFull || isProcessing}
          startIcon={<AddPhotoAlternateRounded />}
          sx={{
            height: THUMBNAIL_SIZE,
            minWidth: THUMBNAIL_SIZE,
            flexDirection: "column",
            gap: "4px",
            // MUI 預設 icon 有左右 margin，直排時會偏左，這裡歸零才會置中
            "& .MuiButton-startIcon": { m: 0 },
          }}
        >
          {addButtonLabel}
          <input
            hidden
            type="file"
            multiple
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            onChange={(event) => {
              void addFiles(event.target.files);
              // 清空選取，讓使用者移除後能再選同一個檔案
              event.target.value = "";
            }}
          />
        </Button>
      </Box>

      <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: "8px" }}>
        {images.length}／{maxImages} 張・JPG、PNG 或 WebP，每張 {maxFileBytes / 1024 / 1024} MB 以內
        {hasCover ? "，第一張為封面" : ""}
      </Typography>

      {message && (
        <Alert severity="warning" sx={{ mt: "8px" }} onClose={() => setMessage("")}>
          {message}
        </Alert>
      )}
    </Box>
  );
}
