"use client";

/**
 * 優惠試算工具：調整免運、滿額折扣與每人金額，即時顯示每人應付多少。
 */

import { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import WorkspaceShell from "@/components/layout/workspace-shell";
import Field from "@/components/shared/field";
import MoneyInput from "@/components/shared/money-input";
import NativeSelect from "@/components/shared/native-select";
import Panel from "@/components/shared/panel";
import { calculatePayments, type DiscountRules } from "@/lib/groupSettlement";
import DiscountRuleFields, { shippingAllocationOptions } from "./discount-rule-fields";
import { PaymentTable, TotalCard } from "./payment-summary";

interface TrialMember {
  id: string;
  name: string;
  amount: number;
}

/** 試算的起始範例，所有欄位都可修改，不會寫入任何訂單。 */
const exampleRules: DiscountRules = {
  freeShippingThreshold: 100000,
  shippingFee: 8000,
  discountThreshold: 150000,
  discountAmount: 15000,
  shippingAllocation: "ratio",
};

const exampleMembers: TrialMember[] = [35000, 28000, 22000].map((amount, index) => ({
  id: `example-${index + 1}`,
  name: `團員 ${index + 1}`,
  amount,
}));

export default function DiscountCalculator() {
  const [rules, setRules] = useState(exampleRules);
  const [members, setMembers] = useState(exampleMembers);
  const [nextNumber, setNextNumber] = useState(exampleMembers.length + 1);

  // 每次輸入改變都重新計算，不需要另外存狀態
  const summary = calculatePayments(
    members.map((member) => ({ memberId: member.id, productAmount: member.amount })),
    rules,
  );
  const updateMember = (id: string, changes: Partial<TrialMember>) =>
    setMembers(members.map((member) => (member.id === id ? { ...member, ...changes } : member)));

  return (
    <WorkspaceShell>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        智慧團購試算
      </Typography>
      <Typography color="textSecondary" sx={{ mb: "15px" }}>
        免運、滿額折扣及分攤預覽。起始數字為範例，修改後即時計算，不會影響任何訂單。
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: "20px",
          alignItems: "start",
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(240px, 1fr)" },
        }}
      >
        <Panel>
          <DiscountRuleFields rules={rules} onChange={setRules} />
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            團員購物金額
          </Typography>
          {members.map((member, index) => (
            <Box
              key={member.id}
              role="group"
              aria-label={`第 ${index + 1} 位團員`}
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr) auto",
                gap: "10px",
                alignItems: "center",
                mb: "10px",
                fontSize: 13,
              }}
            >
              <TextField
                value={member.name}
                slotProps={{ htmlInput: { "aria-label": "團員名稱" } }}
                onChange={(event) => updateMember(member.id, { name: event.target.value })}
              />
              <MoneyInput
                label="購物金額（元）"
                value={member.amount}
                onChange={(amount) => updateMember(member.id, { amount: amount ?? 0 })}
              />
              <Button
                variant="outlined"
                size="small"
                disabled={members.length === 1}
                aria-label={`移除 ${member.name}`}
                onClick={() => setMembers(members.filter((item) => item.id !== member.id))}
              >
                ×
              </Button>
            </Box>
          ))}
          <Button
            variant="outlined"
            size="small"
            sx={{ mb: "13px" }}
            onClick={() => {
              setMembers([
                ...members,
                { id: `member-${nextNumber}`, name: `團員 ${nextNumber}`, amount: 0 },
              ]);
              setNextNumber(nextNumber + 1);
            }}
          >
            ＋ 新增團員
          </Button>
          <Field label="運費分攤">
            <NativeSelect
              value={rules.shippingAllocation}
              options={shippingAllocationOptions}
              onChange={(shippingAllocation) => setRules({ ...rules, shippingAllocation })}
            />
          </Field>
        </Panel>
        <TotalCard title="優惠預覽" totalLabel="預估總金額" summary={summary} />
      </Box>
      <PaymentTable
        summary={summary}
        freeShippingThreshold={rules.freeShippingThreshold}
        getMemberName={(id) => members.find((member) => member.id === id)?.name || "未命名團員"}
      />
    </WorkspaceShell>
  );
}
