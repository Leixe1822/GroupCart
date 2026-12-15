"use client";

import { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import Field from "@/components/shared/field";
import {
  OptionFieldset,
  OptionValueInputs,
  ProductRadioList,
} from "@/components/shared/option-controls";
import QuantityStepper from "@/components/shared/quantity-stepper";
import { formatMoney, getProductLegend } from "@/lib/dailyOrderPresentation";
import {
  estimateUnitPrice,
  getMissingGroupNames,
  reconcileSelections,
} from "@/lib/dailyOrderValidation";
import type { DailyLine, DailyLineInput, DailyOrder } from "@/types/dailyOrder";

interface OrderMenuFormProps {
  order: DailyOrder;
  /** 修改已送出的明細時帶入；品項固定，價格沿用原快照。 */
  line?: DailyLine;
  isBusy: boolean;
  onSubmit: (input: DailyLineInput) => void;
  onCancel?: () => void;
}

/** 單一面板完成選購，所有選項依發起人的菜單設定動態產生。 */
export default function OrderMenuForm({
  order,
  line,
  isBusy,
  onSubmit,
  onCancel,
}: OrderMenuFormProps) {
  const [productId, setProductId] = useState(line?.productId ?? order.products[0].id);

  const product = order.products.find((item) => item.id === productId) ?? order.products[0];
  const [selections, setSelections] = useState(() =>
    reconcileSelections(product, line?.selections),
  );
  const [quantity, setQuantity] = useState(line?.quantity ?? 1);
  const [note, setNote] = useState(line?.note ?? "");

  const missingGroups = getMissingGroupNames(product, selections);

  /** 切換品項時，保留仍然適用的客製化選擇，其餘改回預設值。 */
  function changeProduct(id: string) {
    const next = order.products.find((item) => item.id === id);
    if (!next) return;
    setProductId(id);
    setSelections(reconcileSelections(next, selections));
  }

  return (
    <Box
      component="form"
      onSubmit={(event) => {
        event.preventDefault();
        if (missingGroups.length > 0) return;
        onSubmit({ productId: product.id, quantity, note: note.trim(), selections });
        if (line) return;
        // 保留品項與選項方便連續點餐，只重設數量與備註。
        setQuantity(1);
        setNote("");
      }}
    >
      <OptionFieldset title={getProductLegend(order.category)}>
        <ProductRadioList
          products={order.products}
          selectedId={product.id}
          disabled={Boolean(line)}
          onChange={changeProduct}
        />
      </OptionFieldset>
      {product.optionGroups.map((group) => (
        <OptionFieldset key={group.id} title={`${group.name}${group.required ? "" : "（選填）"}`}>
          <OptionValueInputs
            group={group}
            selectedIds={selections[group.id] ?? []}
            onChange={(ids) => setSelections({ ...selections, [group.id]: ids })}
            getExtraPrice={(value) =>
              line?.selectedOptions.find(
                (option) => option.groupId === group.id && option.valueId === value.id,
              )?.extraPrice ?? value.extraPrice
            }
          />
        </OptionFieldset>
      ))}
      <Field isNote label="備註">
        <TextField
          value={note}
          placeholder="例如：不要吸管"
          onChange={(event) => setNote(event.target.value)}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: "24px" } }}
        />
      </Field>
      <Box
        sx={{
          borderTop: 1,
          borderColor: "divider",
          mt: "20px",
          pt: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <b>數量</b>
        <QuantityStepper value={quantity} onChange={setQuantity} />
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: { xs: "8px", sm: "12px" },
          mt: "18px",
        }}
      >
        <Box aria-live="polite">
          <Typography variant="caption" color="textSecondary" component="p">
            小計
          </Typography>
          <Box component="strong" sx={{ fontSize: 25, color: "primary.dark", lineHeight: 1.55 }}>
            {formatMoney(estimateUnitPrice(product, selections, line) * quantity)}
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: "8px" }}>
          {onCancel && (
            <Button variant="outlined" onClick={onCancel}>
              放棄修改
            </Button>
          )}
          <Button type="submit" variant="contained" disabled={isBusy || missingGroups.length > 0}>
            {line ? "儲存修改" : "加入訂單"}
          </Button>
        </Box>
      </Box>
      {missingGroups.length > 0 && (
        <Typography
          variant="caption"
          role="status"
          component="p"
          sx={{ color: "error.main", textAlign: "right", mt: "8px" }}
        >
          請先選擇{missingGroups.join("、")}
        </Typography>
      )}
    </Box>
  );
}
