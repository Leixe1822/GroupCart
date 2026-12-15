"use client";

import { Box } from "@mui/material";
import Field from "@/components/shared/field";
import MoneyInput from "@/components/shared/money-input";
import type { DiscountRules } from "@/lib/groupSettlement";

export const shippingAllocationOptions = [
  ["ratio", "依消費比例"],
  ["equal", "平均分攤"],
] as const;

/** 開團與試算共用的四個金額欄位；門檻留空代表不啟用該優惠。 */
export default function DiscountRuleFields({
  rules,
  onChange,
}: {
  rules: DiscountRules;
  onChange: (rules: DiscountRules) => void;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: "14px",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
      }}
    >
      <Field label="免運門檻（留空則不免運）">
        <MoneyInput
          isOptional
          value={rules.freeShippingThreshold}
          onChange={(freeShippingThreshold) => onChange({ ...rules, freeShippingThreshold })}
        />
      </Field>
      <Field label="未達門檻運費">
        <MoneyInput
          value={rules.shippingFee}
          onChange={(shippingFee) => onChange({ ...rules, shippingFee: shippingFee ?? 0 })}
        />
      </Field>
      <Field label="滿額折扣門檻（留空則不折扣）">
        <MoneyInput
          isOptional
          value={rules.discountThreshold}
          onChange={(discountThreshold) => onChange({ ...rules, discountThreshold })}
        />
      </Field>
      <Field label="折扣金額">
        <MoneyInput
          value={rules.discountAmount}
          onChange={(discountAmount) => onChange({ ...rules, discountAmount: discountAmount ?? 0 })}
        />
      </Field>
    </Box>
  );
}
