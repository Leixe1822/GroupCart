"use client";

/**
 * 菜單編輯器：新增、修改、刪除品項，也可以套用範本或貼上文字匯入。
 */

import { useState } from "react";
import LockOutlined from "@mui/icons-material/LockOutlined";
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import MoneyInput from "@/components/shared/money-input";
import Notice from "@/components/shared/notice";
import { copyOwnOptionGroups, createDraftProduct, keepLockedProducts } from "@/lib/menuDraft";
import type { DailyCategory } from "@/types/dailyOrder";
import type { MenuDraft, MenuDraftProduct } from "@/types/menuTemplate";
import MenuImportDialog from "./menu-import-dialog";
import MenuSettings from "./menu-settings";
import MenuTemplateDialog from "./menu-template-dialog";

export default function MenuEditor({
  draft,
  category,
  onChange,
  lockedProductIds = [],
}: {
  draft: MenuDraft;
  category: DailyCategory;
  onChange: (draft: MenuDraft) => void;
  /** 已有人點、不能修改或移除的品項；建立訂單時不需要傳。 */
  lockedProductIds?: string[];
}) {
  const [dialog, setDialog] = useState<"template" | "paste" | "scan" | null>(null);

  const isLocked = (id: string) => lockedProductIds.includes(id);
  const hasLockedProducts = draft.products.some((product) => isLocked(product.id));

  // 客製化設定只列出可修改的品項；範本、匯入與設定的結果都要保留鎖定品項
  const editableDraft = {
    ...draft,
    products: draft.products.filter((product) => !isLocked(product.id)),
  };
  const changeEditable = (next: MenuDraft) =>
    onChange(keepLockedProducts(draft, next, lockedProductIds));

  // 只更新指定品項，其他品項維持不變
  const updateProduct = (id: string, changes: Partial<MenuDraftProduct>) =>
    onChange({
      ...draft,
      products: draft.products.map((product) =>
        product.id === id ? { ...product, ...changes } : product,
      ),
    });

  return (
    <>
      <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
        菜單與客製化選項
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
        <Button variant="outlined" size="small" onClick={() => setDialog("template")}>
          使用常用範本
        </Button>
        <Button variant="outlined" size="small" onClick={() => setDialog("paste")}>
          批次貼上
        </Button>
        <Button variant="outlined" size="small" onClick={() => setDialog("scan")}>
          上傳菜單圖片
        </Button>
      </Box>
      <Notice>可先匯入菜單，再確認名稱、價格及客製化選項。圖片辨識目前僅為示範流程。</Notice>
      {hasLockedProducts && (
        <Typography variant="caption" color="textSecondary" component="p" sx={{ mb: "8px" }}>
          已有人點的品項無法修改或刪除
        </Typography>
      )}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>品項</TableCell>
              <TableCell>基本單價</TableCell>
              <TableCell aria-label="操作" />
            </TableRow>
          </TableHead>
          <TableBody>
            {draft.products.map((product, index) => (
              <TableRow key={product.id}>
                <TableCell sx={{ minWidth: 120 }}>
                  <TextField
                    value={product.name}
                    disabled={isLocked(product.id)}
                    slotProps={{ htmlInput: { "aria-label": `品項 ${index + 1} 名稱` } }}
                    onChange={(event) => updateProduct(product.id, { name: event.target.value })}
                  />
                </TableCell>
                <TableCell sx={{ minWidth: 90 }}>
                  <MoneyInput
                    label={`品項 ${index + 1} 單價（元）`}
                    value={product.price}
                    disabled={isLocked(product.id)}
                    onChange={(price) => updateProduct(product.id, { price: price ?? 0 })}
                  />
                </TableCell>
                <TableCell>
                  {isLocked(product.id) ? (
                    <Box
                      title="此品項已有人點，無法修改或刪除"
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "4px",
                        minHeight: 32,
                        fontSize: 13,
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <LockOutlined fontSize="small" />
                      已有人點
                    </Box>
                  ) : (
                    <Button
                      variant="outlined"
                      size="small"
                      // 有鎖定標籤時填滿欄寬，讓按鈕與標籤等寬對齊
                      fullWidth={hasLockedProducts}
                      aria-label={`移除品項 ${product.name || index + 1}`}
                      onClick={() =>
                        onChange({
                          ...draft,
                          products: draft.products.filter((item) => item.id !== product.id),
                        })
                      }
                    >
                      移除
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Button
        variant="outlined"
        size="small"
        sx={{ mt: "14px" }}
        onClick={() =>
          onChange({
            ...draft,
            products: [...draft.products, ...copyOwnOptionGroups(draft, [createDraftProduct()])],
          })
        }
      >
        ＋ 新增品項
      </Button>
      <Box component="hr" sx={{ border: 0, borderTop: 1, borderColor: "divider", my: "20px" }} />
      <MenuSettings draft={editableDraft} category={category} onChange={changeEditable} />
      {dialog === "template" && (
        <MenuTemplateDialog
          draft={draft}
          category={category}
          onApply={changeEditable}
          onClose={() => setDialog(null)}
        />
      )}
      {(dialog === "paste" || dialog === "scan") && (
        <MenuImportDialog
          mode={dialog}
          onClose={() => setDialog(null)}
          onImport={(products, behavior) => {
            const newProducts = copyOwnOptionGroups(draft, products);
            changeEditable({
              ...draft,
              products: behavior === "append" ? [...draft.products, ...newProducts] : newProducts,
            });
          }}
        />
      )}
    </>
  );
}
