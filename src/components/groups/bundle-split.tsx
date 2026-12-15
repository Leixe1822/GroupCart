"use client";

/**
 * 組合商品拆分試算：輸入整組價格、件數與各人認購量，算出每人應付金額。
 */

import { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import WorkspaceShell from "@/components/layout/workspace-shell";
import Field from "@/components/shared/field";
import MoneyInput from "@/components/shared/money-input";
import Panel from "@/components/shared/panel";
import QuantityStepper from "@/components/shared/quantity-stepper";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import { allocateBundle } from "@/lib/groupSettlement";
import { orderingColors } from "@/theme/orderingTokens";
import BundleProgress from "./bundle-progress";

const MAX_BUNDLE_UNITS = 999;

interface SplitMember {
  id: string;
  name: string;
  quantity: number;
}
/** 起始範例，可完整修改；實際團購的拆分請見各團購頁。 */
const exampleMembers: SplitMember[] = [2, 1, 1].map((quantity, index) => ({
  id: `example-${index + 1}`,
  name: `團員 ${index + 1}`,
  quantity,
}));

export default function BundleSplit() {
  const [productName, setProductName] = useState("洗髮精六入組");
  const [bundlePrice, setBundlePrice] = useState(120000);
  const [units, setUnits] = useState(6);
  const [members, setMembers] = useState(exampleMembers);
  const [nextNumber, setNextNumber] = useState(exampleMembers.length + 1);

  // 目前所有人加總認購的件數
  const claimed = members.reduce((sum, member) => sum + member.quantity, 0);

  // 依件數比例分攤金額，加總一定等於已認購部分的價格
  const amounts = allocateBundle(
    bundlePrice,
    units,
    members.map((member) => member.quantity),
  );
  const updateMember = (id: string, changes: Partial<SplitMember>) =>
    setMembers(members.map((member) => (member.id === id ? { ...member, ...changes } : member)));

  return (
    <WorkspaceShell>
      <Typography variant="h1" sx={{ mb: "8px" }}>
        組合商品拆分
      </Typography>
      <Typography color="textSecondary" sx={{ mb: "15px" }}>
        試算整組商品拆分後的單價與個人金額。起始內容為範例，不會影響任何團購。
      </Typography>
      <Panel>
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px", mb: "15px" }}>
          <Box
            aria-hidden="true"
            sx={{
              width: 48,
              height: 48,
              borderRadius: "10px",
              bgcolor: orderingColors.iconTile,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Inventory2Outlined />
          </Box>
          <Box>
            <Typography variant="h3" component="h2">
              {productName.trim() || "未命名商品"}
            </Typography>
            <b>{formatMoney(bundlePrice)}</b>{" "}
            <Typography variant="caption" color="textSecondary">
              每件 {formatMoney(bundlePrice / units)}
            </Typography>
          </Box>
        </Box>
        <Box
          sx={{
            display: "grid",
            columnGap: "14px",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "2fr 1fr 1fr" },
          }}
        >
          <Field label="商品名稱">
            <TextField
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
            />
          </Field>
          <Field label="商品總價（元）">
            <MoneyInput value={bundlePrice} onChange={(price) => setBundlePrice(price ?? 0)} />
          </Field>
          {/* 整組數量不可低於已認購數，避免出現超額認購。 */}
          <Field component="div" label="整組數量">
            <QuantityStepper
              label="整組數量"
              value={units}
              min={Math.max(1, claimed)}
              max={MAX_BUNDLE_UNITS}
              onChange={setUnits}
            />
          </Field>
        </Box>
        <BundleProgress claimed={claimed} capacity={units} label={`${productName}認購進度`}>
          {members.map((member, index) => (
            <Box
              key={member.id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                py: "12px",
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <TextField
                value={member.name}
                sx={{ flex: 1 }}
                slotProps={{ htmlInput: { "aria-label": `第 ${index + 1} 位認購者` } }}
                onChange={(event) => updateMember(member.id, { name: event.target.value })}
              />
              <QuantityStepper
                label={`${member.name}認購數量`}
                value={member.quantity}
                min={0}
                max={member.quantity + units - claimed}
                onChange={(quantity) => updateMember(member.id, { quantity })}
              />
              <Box component="b" sx={{ minWidth: 72, textAlign: "right" }}>
                {formatMoney(amounts[index])}
              </Box>
            </Box>
          ))}
          <Button
            variant="outlined"
            size="small"
            sx={{ mt: "12px" }}
            onClick={() => {
              setMembers([
                ...members,
                { id: `member-${nextNumber}`, name: `團員 ${nextNumber}`, quantity: 0 },
              ]);
              setNextNumber(nextNumber + 1);
            }}
          >
            ＋ 新增認購者
          </Button>
        </BundleProgress>
      </Panel>
    </WorkspaceShell>
  );
}
