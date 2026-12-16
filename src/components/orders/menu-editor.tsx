"use client";

/**
 * 菜單編輯器：新增、修改、刪除品項，也可以套用範本或貼上文字匯入。
 */

import { useState } from "react";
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
import { createDraftProduct } from "@/lib/menuDraft";
import type { DailyCategory } from "@/types/dailyOrder";
import type { MenuDraft, MenuDraftProduct } from "@/types/menuTemplate";
import MenuImportDialog from "./menu-import-dialog";
import MenuSettings from "./menu-settings";
import MenuTemplateDialog from "./menu-template-dialog";

export default function MenuEditor({
  draft,
  category,
  onChange,
}: {
  draft: MenuDraft;
  category: DailyCategory;
  onChange: (draft: MenuDraft) => void;
}) {
  const [dialog, setDialog] = useState<"template" | "paste" | "scan" | null>(null);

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
                    slotProps={{ htmlInput: { "aria-label": `品項 ${index + 1} 名稱` } }}
                    onChange={(event) => updateProduct(product.id, { name: event.target.value })}
                  />
                </TableCell>
                <TableCell sx={{ minWidth: 90 }}>
                  <MoneyInput
                    label={`品項 ${index + 1} 單價（元）`}
                    value={product.price}
                    onChange={(price) => updateProduct(product.id, { price: price ?? 0 })}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    variant="outlined"
                    size="small"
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
        onClick={() => onChange({ ...draft, products: [...draft.products, createDraftProduct()] })}
      >
        ＋ 新增品項
      </Button>
      <Box component="hr" sx={{ border: 0, borderTop: 1, borderColor: "divider", my: "20px" }} />
      <MenuSettings draft={draft} category={category} onChange={onChange} />
      {dialog === "template" && (
        <MenuTemplateDialog
          draft={draft}
          category={category}
          onApply={onChange}
          onClose={() => setDialog(null)}
        />
      )}
      {(dialog === "paste" || dialog === "scan") && (
        <MenuImportDialog
          mode={dialog}
          onClose={() => setDialog(null)}
          onImport={(products, behavior) =>
            onChange({
              ...draft,
              products: behavior === "append" ? [...draft.products, ...products] : products,
            })
          }
        />
      )}
    </>
  );
}
