"use client";

/**
 * 點餐頁與訂單管理頁共用的菜單照片：顯示縮圖，點一下放大看。
 */

import { useState } from "react";
import Image from "next/image";
import { Box, Dialog, IconButton } from "@mui/material";
import CloseRounded from "@mui/icons-material/CloseRounded";

export default function MenuPhotos({ images, storeName }: { images: string[]; storeName: string }) {
  // 目前放大的照片索引；null 代表沒有打開
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Box sx={{ mb: "15px" }}>
      <Box component="p" sx={{ m: "0 0 8px", fontWeight: 700 }}>
        菜單照片
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        {images.map((image, index) => (
          <Box
            key={`${index}-${image.slice(-12)}`}
            component="button"
            type="button"
            aria-label={`放大第 ${index + 1} 張菜單照片`}
            onClick={() => setOpenIndex(index)}
            sx={{
              position: "relative",
              width: 88,
              height: 88,
              p: 0,
              border: 1,
              borderColor: "divider",
              borderRadius: "10px",
              overflow: "hidden",
              cursor: "zoom-in",
              bgcolor: "background.paper",
            }}
          >
            <Image src={image} alt="" fill unoptimized style={{ objectFit: "cover" }} />
          </Box>
        ))}
      </Box>

      <Dialog
        open={openIndex !== null}
        onClose={() => setOpenIndex(null)}
        aria-label={`${storeName}菜單照片`}
        // 全站對話框預設寬 490px，看菜單太小，這裡放寬
        slotProps={{ paper: { sx: { maxWidth: 900, width: "auto", overflow: "hidden" } } }}
      >
        <IconButton
          aria-label="關閉照片"
          onClick={() => setOpenIndex(null)}
          sx={{ position: "absolute", top: 8, right: 8, bgcolor: "rgba(255, 255, 255, 0.9)" }}
        >
          <CloseRounded />
        </IconButton>

        {openIndex !== null && (
          // 放大檢視保留原始比例，用一般 img 讓寬高自動依圖片決定
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[openIndex]}
            alt={`${storeName}菜單照片 ${openIndex + 1}`}
            style={{ display: "block", maxWidth: "100%", maxHeight: "85vh" }}
          />
        )}
      </Dialog>
    </Box>
  );
}
