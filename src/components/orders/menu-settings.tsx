"use client";

import { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import Field from "@/components/shared/field";
import {
  OptionFieldset,
  OptionValueInputs,
  ProductRadioList,
} from "@/components/shared/option-controls";
import {
  createOptionGroup,
  removeSharedGroup,
  resolveOptionGroup,
  setProductOverride,
} from "@/lib/menuDraft";
import { getProductLegend } from "@/lib/dailyOrderPresentation";
import type { DailyCategory, OptionGroup } from "@/types/dailyOrder";
import type { MenuDraft } from "@/types/menuTemplate";
import OptionGroupEditor from "./option-group-editor";

/**
 * 以參與者實際點餐的樣式設定預設值。
 * 畫面呈現目前選取品項的結果：有覆寫時修改該品項，沒有覆寫時修改共用群組。
 */
export default function MenuSettings({
  draft,
  category,
  onChange,
}: {
  draft: MenuDraft;
  category: DailyCategory;
  onChange: (draft: MenuDraft) => void;
}) {
  const [previewId, setPreviewId] = useState("");

  const product = draft.products.find((item) => item.id === previewId) ?? draft.products[0];
  const updateShared = (group: OptionGroup) =>
    onChange({
      ...draft,
      sharedGroups: draft.sharedGroups.map((item) => (item.id === group.id ? group : item)),
    });
  const countOverrides = (productId: string) =>
    Object.keys(draft.products.find((item) => item.id === productId)?.overrides ?? {}).length;

  return (
    <Box component="section" aria-labelledby="menu-settings-title">
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          mb: "20px",
        }}
      >
        <Typography id="menu-settings-title" variant="h3">
          共用客製化選項
        </Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={() =>
            onChange({ ...draft, sharedGroups: [...draft.sharedGroups, createOptionGroup()] })
          }
        >
          ＋ 新增群組
        </Button>
      </Box>
      <Typography color="textSecondary">以實際點餐的樣式設定預設選項，套用至整份菜單。</Typography>
      {product && (
        <OptionFieldset isEditing title={getProductLegend(category)}>
          <ProductRadioList
            products={draft.products}
            selectedId={product.id}
            onChange={setPreviewId}
            renderDetail={(id) =>
              countOverrides(id) > 0 && (
                <Typography component="span" variant="caption" color="primary">
                  　{countOverrides(id)} 組單獨設定
                </Typography>
              )
            }
          />
        </OptionFieldset>
      )}
      {draft.sharedGroups.map((sharedGroup) => {
        const override = product?.overrides[sharedGroup.id];
        const group = resolveOptionGroup(product, sharedGroup);
        const setOverride = (next: OptionGroup | null | undefined) => {
          if (product) onChange(setProductOverride(draft, product.id, sharedGroup.id, next));
        };

        return (
          <OptionFieldset
            key={sharedGroup.id}
            isEditing
            title={
              <>
                {(group ?? sharedGroup).name.trim() || "未命名群組"}
                {override !== undefined && product && (
                  <Typography component="span" variant="caption" color="primary">
                    　僅限「{product.name || "未命名品項"}」
                  </Typography>
                )}
              </>
            }
            action={
              <OptionGroupEditor
                sharedGroup={sharedGroup}
                override={override}
                productName={product ? product.name || "未命名品項" : null}
                onSharedChange={updateShared}
                onOverrideChange={setOverride}
                onRemove={() => onChange(removeSharedGroup(draft, sharedGroup.id))}
              />
            }
          >
            {group ? (
              <OptionValueInputs
                group={group}
                selectedIds={group.defaultValueIds}
                onChange={(defaultValueIds) => {
                  const next = { ...group, defaultValueIds };
                  if (override === undefined) updateShared(next);
                  else setOverride(next);
                }}
              />
            ) : (
              <Typography variant="caption" color="textSecondary">
                此品項不提供這個群組。
              </Typography>
            )}
          </OptionFieldset>
        );
      })}
      <Field isNote label="備註（點餐介面預覽）">
        <TextField
          disabled
          placeholder="例如：不要吸管"
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: "24px", bgcolor: "#fafafa" } }}
        />
      </Field>
      <Typography variant="caption" color="textSecondary" component="p">
        選取代表預設值；未選取的選項仍會提供給參與者。要讓特定品項使用不同選項，請先選取品項，再從「編輯選項」調整套用範圍。
      </Typography>
    </Box>
  );
}
