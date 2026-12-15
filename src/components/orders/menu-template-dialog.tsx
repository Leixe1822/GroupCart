"use client";

/**
 * 菜單範本對話框：套用內建或自訂範本，也可以把目前菜單存成範本。
 */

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
import ListRow from "@/components/shared/list-row";
import { cloneMenuDraft } from "@/lib/menuDraft";
import { dailyCategories } from "@/lib/dailyOrderPresentation";
import { builtInMenuTemplates } from "@/mocks/menuTemplates";
import { useMenuTemplateStore } from "@/store/menuTemplateStore";
import type { DailyCategory } from "@/types/dailyOrder";
import type { MenuDraft, MenuTemplate } from "@/types/menuTemplate";

export default function MenuTemplateDialog({
  draft,
  category,
  onApply,
  onClose,
}: {
  draft: MenuDraft;
  category: DailyCategory;
  onApply: (draft: MenuDraft) => void;
  onClose: () => void;
}) {
  const { templates, isLoading, error, fetchTemplates, saveTemplate, removeTemplate } =
    useMenuTemplateStore();
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    void fetchTemplates();
  }, [fetchTemplates]);

  const renderTemplate = (template: MenuTemplate, isCustom: boolean) => (
    <ListRow
      key={template.id}
      title={template.name}
      subtitle={`${dailyCategories[template.category]}・${template.products.length} 項・${template.sharedGroups.length} 組客製化`}
    >
      {isCustom && (
        <Button
          variant="outlined"
          size="small"
          disabled={isLoading}
          aria-label={`刪除範本 ${template.name}`}
          onClick={() => void removeTemplate(template.id)}
        >
          刪除
        </Button>
      )}
      <Button
        variant="contained"
        size="small"
        aria-label={`套用範本 ${template.name}`}
        onClick={() => {
          onApply(cloneMenuDraft(template));
          onClose();
        }}
      >
        套用
      </Button>
    </ListRow>
  );

  return (
    <Dialog open onClose={onClose} aria-labelledby="menu-template-title">
      <DialogTitle id="menu-template-title">常用菜單範本</DialogTitle>
      <DialogContent>
        <Typography variant="caption" color="textSecondary" component="p">
          套用後會取代目前的品項與客製化選項。
        </Typography>
        {builtInMenuTemplates.map((template) => renderTemplate(template, false))}
        {templates.map((template) => renderTemplate(template, true))}
        <Typography variant="h3" component="p" sx={{ mt: "16px", mb: "10px" }}>
          將目前菜單存為範本
        </Typography>
        <Box sx={{ display: "flex", gap: "12px" }}>
          <TextField
            value={name}
            placeholder="例如：公司常訂飲料"
            onChange={(event) => {
              setName(event.target.value);
              setNotice("");
            }}
            slotProps={{ htmlInput: { "aria-label": "範本名稱", maxLength: 40 } }}
          />
          <Button
            variant="outlined"
            disabled={isLoading || !name.trim()}
            onClick={async () => {
              if (!(await saveTemplate({ ...draft, name, category }))) return;
              setNotice(`已儲存範本「${name.trim()}」`);
              setName("");
            }}
          >
            儲存
          </Button>
        </Box>
        {notice && (
          <Alert severity="success" sx={{ mt: "12px" }}>
            {notice}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mt: "12px" }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          關閉
        </Button>
      </DialogActions>
    </Dialog>
  );
}
