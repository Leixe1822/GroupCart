"use client";

import { useState } from "react";
import {
  Box,
  Button,
  ButtonBase,
  Checkbox,
  FormControlLabel,
  Popover,
  TextField,
  Typography,
} from "@mui/material";
import Field from "@/components/shared/field";
import MoneyInput from "@/components/shared/money-input";
import NativeSelect from "@/components/shared/native-select";
import { orderingColors } from "@/theme/orderingTokens";
import type { OptionGroup } from "@/types/dailyOrder";

const selectionOptions = [
  ["single", "單選"],
  ["multiple", "多選"],
] as const;

const scopeOptions = (productName: string) =>
  [
    ["shared", "整份菜單"],
    ["product", `僅限「${productName}」`],
  ] as const;

interface OptionGroupEditorProps {
  sharedGroup: OptionGroup;
  /** 目前選取品項的覆寫：undefined 代表沿用共用設定，null 代表不提供。 */
  override: OptionGroup | null | undefined;
  productName: string | null;
  onSharedChange: (group: OptionGroup) => void;
  onOverrideChange: (override: OptionGroup | null | undefined) => void;
  onRemove: () => void;
}

/** 群組的小型編輯入口。平時只呈現選項，展開後才顯示名稱、規則與加價欄位。 */
export default function OptionGroupEditor({
  sharedGroup,
  override,
  productName,
  onSharedChange,
  onOverrideChange,
  onRemove,
}: OptionGroupEditorProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const isProductScope = productName !== null && override !== undefined;
  const group = isProductScope ? override : sharedGroup;
  const handleChange = (next: OptionGroup) =>
    isProductScope ? onOverrideChange(next) : onSharedChange(next);

  return (
    <>
      <ButtonBase
        disableRipple
        aria-haspopup="dialog"
        aria-expanded={Boolean(anchor)}
        aria-label={`編輯選項：${sharedGroup.name}`}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{
          fontSize: 12,
          color: "primary.dark",
          flexShrink: 0,
          py: "4px",
          "&.Mui-focusVisible": { outline: `3px solid ${orderingColors.focus}`, outlineOffset: 2 },
        }}
      >
        {anchor ? "▾" : "▸"} 編輯選項
      </ButtonBase>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            role: "dialog",
            "aria-label": `編輯「${sharedGroup.name}」`,
            sx: {
              width: "min(340px, calc(100vw - 36px))",
              p: "14px",
              mt: "4px",
              border: 1,
              borderColor: "divider",
              borderRadius: "12px",
              boxShadow: "0 8px 24px #0002",
            },
          },
        }}
      >
        {productName !== null && (
          <Field label="套用範圍">
            <NativeSelect
              value={isProductScope ? "product" : "shared"}
              options={scopeOptions(productName)}
              onChange={(scope) =>
                onOverrideChange(scope === "product" ? structuredClone(sharedGroup) : undefined)
              }
            />
          </Field>
        )}
        {isProductScope && (
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={override !== null}
                onChange={(event) =>
                  onOverrideChange(event.target.checked ? structuredClone(sharedGroup) : null)
                }
              />
            }
            label={<Typography variant="body2">此品項提供這個群組</Typography>}
          />
        )}
        {group && <GroupFields group={group} onChange={handleChange} />}
        <Box sx={{ display: "flex", justifyContent: "space-between", mt: "14px" }}>
          {isProductScope ? (
            <Button variant="outlined" size="small" onClick={() => onOverrideChange(undefined)}>
              改回共用設定
            </Button>
          ) : (
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => {
                setAnchor(null);
                onRemove();
              }}
            >
              移除群組
            </Button>
          )}
          <Button variant="contained" size="small" onClick={() => setAnchor(null)}>
            完成
          </Button>
        </Box>
      </Popover>
    </>
  );
}

function GroupFields({
  group,
  onChange,
}: {
  group: OptionGroup;
  onChange: (group: OptionGroup) => void;
}) {
  return (
    <>
      <Field label="群組名稱">
        <TextField
          value={group.name}
          onChange={(event) => onChange({ ...group, name: event.target.value })}
        />
      </Field>
      <Box sx={{ display: "flex", alignItems: "flex-end", gap: "14px" }}>
        <Box sx={{ flex: 1 }}>
          <Field label="選擇類型">
            <NativeSelect
              value={group.selection}
              options={selectionOptions}
              onChange={(selection) =>
                onChange({
                  ...group,
                  selection,
                  // 多選改單選時最多保留一個預設值，其餘選項仍提供給參與者。
                  defaultValueIds:
                    selection === "single"
                      ? group.defaultValueIds.slice(0, 1)
                      : group.defaultValueIds,
                })
              }
            />
          </Field>
        </Box>
        <FormControlLabel
          sx={{ mb: "13px", mr: 0 }}
          control={
            <Checkbox
              size="small"
              checked={group.required}
              onChange={(event) => onChange({ ...group, required: event.target.checked })}
            />
          }
          label={<Typography variant="body2">必填</Typography>}
        />
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 84px auto",
          gap: "6px",
          alignItems: "center",
          fontSize: 13,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          選項名稱
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, gridColumn: "2 / -1" }}>
          加價（元）
        </Typography>
        {group.values.map((value, index) => (
          <Box key={value.id} sx={{ display: "contents" }}>
            <TextField
              value={value.name}
              slotProps={{ htmlInput: { "aria-label": `選項 ${index + 1} 名稱` } }}
              onChange={(event) =>
                onChange({
                  ...group,
                  values: group.values.map((item) =>
                    item.id === value.id ? { ...item, name: event.target.value } : item,
                  ),
                })
              }
            />
            <MoneyInput
              label={`選項 ${index + 1} 加價`}
              value={value.extraPrice}
              onChange={(extraPrice) =>
                onChange({
                  ...group,
                  values: group.values.map((item) =>
                    item.id === value.id ? { ...item, extraPrice: extraPrice ?? 0 } : item,
                  ),
                })
              }
            />
            <Button
              variant="outlined"
              size="small"
              aria-label={`移除選項 ${value.name || index + 1}`}
              disabled={group.values.length === 1}
              onClick={() =>
                onChange({
                  ...group,
                  values: group.values.filter((item) => item.id !== value.id),
                  defaultValueIds: group.defaultValueIds.filter((id) => id !== value.id),
                })
              }
            >
              ×
            </Button>
          </Box>
        ))}
      </Box>
      <Button
        variant="outlined"
        size="small"
        sx={{ mt: "8px" }}
        onClick={() =>
          onChange({
            ...group,
            values: [...group.values, { id: crypto.randomUUID(), name: "", extraPrice: 0 }],
          })
        }
      >
        ＋ 新增選項
      </Button>
    </>
  );
}
