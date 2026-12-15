"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from "@mui/material";
import Notice from "@/components/shared/notice";
import { createDraftProduct } from "@/lib/menuDraft";
import {
  getImportRowError,
  parseMenuPrice,
  parseMenuText,
  type ImportedMenuRow,
} from "@/lib/menuImport";
import type { MenuDraftProduct } from "@/types/menuTemplate";

/** 僅供示範匯入流程，不是圖片的辨識結果。 */
const SCAN_SAMPLE_TEXT = "珍珠奶茶,65\n四季春茶,35\n鮮奶紅茶,60";

interface MenuImportDialogProps {
  mode: "paste" | "scan";
  onClose: () => void;
  onImport: (products: MenuDraftProduct[], behavior: "append" | "replace") => void;
}

/** 貼上與圖片示範共用相同的預覽及修正步驟，確認前不會更動菜單。 */
export default function MenuImportDialog({ mode, onClose, onImport }: MenuImportDialogProps) {
  const isScan = mode === "scan";
  const [text, setText] = useState(isScan ? SCAN_SAMPLE_TEXT : "");

  const [rows, setRows] = useState<ImportedMenuRow[] | null>(null);
  const [message, setMessage] = useState("");

  const errorCount = rows?.filter(getImportRowError).length ?? 0;

  /** 解析貼上的文字並顯示預覽；沒有內容時提示使用者。 */
  function showPreview() {
    const parsedRows = parseMenuText(text);
    setMessage(parsedRows.length === 0 ? "請貼上至少一行品名與價格。" : "");
    setRows(parsedRows.length === 0 ? null : parsedRows);
  }

  /** 在預覽中修改某一行的品名或價格。 */
  function updateRow(line: number, changes: Partial<ImportedMenuRow>) {
    setRows(
      (current) =>
        current?.map((row) => (row.line === line ? { ...row, ...changes } : row)) ?? null,
    );
  }

  /** 確認匯入：append 加到現有菜單後面，replace 取代整份菜單。 */
  function confirmImport(behavior: "append" | "replace") {
    if (!rows) return;
    onImport(
      rows.map((row) => createDraftProduct(row.name.trim(), parseMenuPrice(row.priceText) ?? 0)),
      behavior,
    );
    onClose();
  }

  return (
    <Dialog open onClose={onClose} aria-labelledby="menu-import-title">
      <DialogTitle id="menu-import-title">
        {isScan ? "上傳菜單圖片（示範）" : "批次貼上菜單"}
      </DialogTitle>
      <DialogContent>
        {rows === null ? (
          <>
            {isScan ? (
              <ScanDemo />
            ) : (
              <Typography sx={{ mb: "10px" }}>
                每行輸入「品名,價格」，可從試算表直接貼上。
              </Typography>
            )}
            <TextField
              multiline
              minRows={isScan ? 4 : 7}
              value={text}
              placeholder={SCAN_SAMPLE_TEXT}
              onChange={(event) => setText(event.target.value)}
              slotProps={{ htmlInput: { "aria-label": isScan ? "示範品項" : "菜單文字" } }}
            />
          </>
        ) : (
          <>
            <Typography sx={{ mb: "10px" }}>共 {rows.length} 項，匯入前可直接修改。</Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 96px auto",
                gap: "8px",
                alignItems: "start",
                fontSize: 14,
              }}
            >
              {rows.map((row) => {
                const error = getImportRowError(row);

                return (
                  <Box key={row.line} sx={{ display: "contents" }}>
                    <TextField
                      value={row.name}
                      error={error === "缺少品名"}
                      helperText={error && `第 ${row.line} 行：${error}`}
                      slotProps={{ htmlInput: { "aria-label": `第 ${row.line} 行品名` } }}
                      onChange={(event) => updateRow(row.line, { name: event.target.value })}
                    />
                    <TextField
                      value={row.priceText}
                      error={error === "價格無效"}
                      slotProps={{
                        htmlInput: { "aria-label": `第 ${row.line} 行價格`, inputMode: "decimal" },
                      }}
                      onChange={(event) => updateRow(row.line, { priceText: event.target.value })}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{ mt: "5px" }}
                      aria-label={`略過第 ${row.line} 行`}
                      onClick={() =>
                        setRows(
                          rows.length > 1 ? rows.filter((item) => item.line !== row.line) : null,
                        )
                      }
                    >
                      ×
                    </Button>
                  </Box>
                );
              })}
            </Box>
            {errorCount > 0 && (
              <Alert severity="warning" sx={{ mt: "12px" }}>
                還有 {errorCount} 行需要修正或略過。
              </Alert>
            )}
          </>
        )}
        {message && (
          <Alert severity="error" sx={{ mt: "12px" }}>
            {message}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        {rows === null ? (
          <>
            <Button variant="outlined" onClick={onClose}>
              關閉
            </Button>
            <Button variant="contained" onClick={showPreview}>
              {isScan ? "預覽示範品項" : "預覽匯入結果"}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outlined" onClick={() => setRows(null)}>
              返回修改
            </Button>
            <Button
              variant="outlined"
              disabled={errorCount > 0}
              onClick={() => confirmImport("append")}
            >
              加到目前菜單
            </Button>
            <Button
              variant="contained"
              disabled={errorCount > 0}
              onClick={() => confirmImport("replace")}
            >
              取代目前菜單
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

function ScanDemo() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  // 預覽網址只存在於此裝置；更換圖片或關閉時釋放，避免占用記憶體。
  useEffect(
    () => () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    },
    [imageUrl],
  );

  return (
    <>
      <Notice>
        尚未串接 AI 或
        OCR：圖片只會在本機預覽，不會上傳，也不會真的辨識。下方是固定的示範品項，與圖片內容無關。
      </Notice>
      <input
        type="file"
        accept="image/*"
        aria-label="選擇菜單圖片"
        onChange={(event) => {
          const file = event.target.files?.[0];
          setImageUrl(file ? URL.createObjectURL(file) : null);
        }}
      />
      {/* 本機暫存網址無法使用 next/image 最佳化。 */}
      {imageUrl && (
        <Box
          component="img"
          src={imageUrl}
          alt="已選擇的菜單圖片預覽"
          sx={{ display: "block", maxWidth: "100%", maxHeight: 200, mx: "auto", my: "10px" }}
        />
      )}
      <Typography variant="h3" component="p" sx={{ my: "10px" }}>
        示範品項（非辨識結果）
      </Typography>
    </>
  );
}
