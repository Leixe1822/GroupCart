"use client";

/**
 * 點餐時的客製化選項（單選圓點、多選勾選），並顯示加價金額。
 */

import { useId, type ReactNode } from "react";
import { Box, Checkbox, FormControlLabel, Radio } from "@mui/material";
import { orderingColors } from "@/theme/orderingTokens";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import type { OptionGroup, OptionValue } from "@/types/dailyOrder";

const circleStyle = {
  width: 21,
  height: 21,
  borderRadius: "50%",
  display: "grid",
  placeContent: "center",
  border: "1px solid",
  boxSizing: "border-box",
};

const emptyCircle = (
  <Box component="span" sx={{ ...circleStyle, borderColor: "#d4d0ca", bgcolor: "#fff" }} />
);

const selectedRadio = (
  <Box
    component="span"
    sx={{ ...circleStyle, borderColor: "primary.main", bgcolor: "primary.main" }}
  >
    <Box component="span" sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: "#fff" }} />
  </Box>
);

const selectedCheckbox = (
  <Box
    component="span"
    sx={{ ...circleStyle, borderColor: "primary.main", bgcolor: "primary.main" }}
  >
    <Box
      component="span"
      sx={{
        width: 8,
        height: 4,
        boxSizing: "content-box",
        border: "solid #fff",
        borderWidth: "0 0 2px 2px",
        transform: "rotate(-45deg) translate(1px, -1px)",
      }}
    />
  </Box>
);

const controlStyle = {
  p: 0,
  "&.Mui-focusVisible": { outline: `3px solid ${orderingColors.focus}`, outlineOffset: 2 },
};

const labelStyle = {
  m: 0,
  gap: "9px",
  minHeight: 28,
  "& .MuiFormControlLabel-label": { fontSize: 15, lineHeight: 1.55 },
};

const legendStyle = { px: "2px", fontSize: 14, fontWeight: 600, color: "text.secondary" };

/** 一組選項的外框；標題與右側操作並排，因此以 aria-labelledby 命名而非 legend。 */
export function OptionFieldset({
  title,
  action,
  children,
  isEditing = false,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  isEditing?: boolean;
}) {
  const titleId = useId();

  return (
    <Box
      component="fieldset"
      aria-labelledby={titleId}
      sx={{ border: 0, p: 0, m: isEditing ? "16px 0 20px" : "0 0 19px", minWidth: 0 }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          mb: isEditing && action ? "14px" : "10px",
        }}
      >
        <Box id={titleId} sx={legendStyle}>
          {title}
        </Box>
        {action}
      </Box>
      {children}
    </Box>
  );
}

/** 品項直向排列，發起人預覽與參與者點餐共用。 */
export function ProductRadioList({
  products,
  selectedId,
  disabled = false,
  onChange,
  renderDetail,
}: {
  products: { id: string; name: string; price: number }[];
  selectedId: string;
  disabled?: boolean;
  onChange: (id: string) => void;
  renderDetail?: (id: string) => ReactNode;
}) {
  const name = useId();

  return (
    <Box sx={{ display: "grid", gap: "10px", justifyItems: "start" }}>
      {products.map((product) => (
        <FormControlLabel
          key={product.id}
          sx={labelStyle}
          disabled={disabled && product.id !== selectedId}
          control={
            <Radio
              name={name}
              value={product.id}
              checked={product.id === selectedId}
              onChange={() => onChange(product.id)}
              icon={emptyCircle}
              checkedIcon={selectedRadio}
              disableRipple
              sx={controlStyle}
            />
          }
          label={
            <>
              {product.name.trim() || "未命名品項"}　{formatMoney(product.price)} 起
              {renderDetail?.(product.id)}
            </>
          }
        />
      ))}
    </Box>
  );
}

/** 只影響呈現方式；選項資料沒有針對飲料硬編碼。 */
const isSizeGroup = (group: OptionGroup) =>
  group.selection === "single" && /杯型|尺寸|大小/.test(group.name);

/** 依群組設定動態呈現：尺寸類單選用膠囊，其餘單選用 Radio，多選用 Checkbox。 */
export function OptionValueInputs({
  group,
  selectedIds,
  onChange,
  getExtraPrice = (value) => value.extraPrice,
}: {
  group: OptionGroup;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  getExtraPrice?: (value: OptionValue) => number;
}) {
  const name = useId();

  const isMultiple = group.selection === "multiple";
  const isPill = isSizeGroup(group);
  const getLabel = (value: OptionValue) => {
    const extraPrice = getExtraPrice(value);

    return `${value.name.trim() || "未命名選項"}${extraPrice > 0 ? ` +$${extraPrice / 100}` : ""}`;
  };
  // 選填的單選群組需要能夠取消選擇，因此額外提供「不指定」。
  const choices = [
    ...group.values.map((value) => ({ id: value.id, label: getLabel(value) })),
    ...(!isMultiple && !group.required ? [{ id: "", label: "不指定" }] : []),
  ];

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: "8px 14px", sm: "10px 20px" } }}>
      {choices.map((choice) => {
        const isSelected = choice.id ? selectedIds.includes(choice.id) : selectedIds.length === 0;
        const handleChange = () => {
          if (!isMultiple) onChange(choice.id ? [choice.id] : []);
          else
            onChange(
              isSelected
                ? selectedIds.filter((id) => id !== choice.id)
                : [...selectedIds, choice.id],
            );
        };
        if (isPill)
          return (
            <Box component="label" key={choice.id} sx={{ position: "relative", cursor: "pointer" }}>
              <Box
                component="input"
                type="radio"
                name={name}
                checked={isSelected}
                onChange={handleChange}
                sx={{
                  position: "absolute",
                  opacity: 0,
                  width: "1px",
                  height: "1px",
                  "&:checked + span": {
                    bgcolor: orderingColors.pill,
                    color: "text.primary",
                    fontWeight: 650,
                  },
                  "&:focus-visible + span": { outline: `3px solid ${orderingColors.focus}` },
                }}
              />
              <Box
                component="span"
                sx={{
                  display: "block",
                  px: "17px",
                  py: "7px",
                  borderRadius: "24px",
                  color: "text.secondary",
                }}
              >
                {choice.label}
              </Box>
            </Box>
          );
        const controlProps = {
          name,
          checked: isSelected,
          onChange: handleChange,
          icon: emptyCircle,
          disableRipple: true,
          sx: controlStyle,
        };

        return (
          <FormControlLabel
            key={choice.id}
            sx={labelStyle}
            label={choice.label}
            control={
              isMultiple ? (
                <Checkbox {...controlProps} checkedIcon={selectedCheckbox} />
              ) : (
                <Radio {...controlProps} checkedIcon={selectedRadio} />
              )
            }
          />
        );
      })}
    </Box>
  );
}
