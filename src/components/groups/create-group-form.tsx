"use client";

/**
 * 建立團購的三步驟表單：基本資料 → 商品設定 → 優惠規則及確認。
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import Field from "@/components/shared/field";
import MoneyInput from "@/components/shared/money-input";
import NativeSelect from "@/components/shared/native-select";
import Notice from "@/components/shared/notice";
import RouteButton from "@/components/route-button";
import { useIsClient } from "@/components/shared/use-is-client";
import WizardLayout, { WizardPreview } from "@/components/shared/wizard-layout";
import { getDeadlineError, getDefaultDeadline } from "@/lib/deadline";
import { formatMoney } from "@/lib/dailyOrderPresentation";
import { formatGroupDeadline } from "@/lib/groupPresentation";
import type { DiscountRules } from "@/lib/groupSettlement";
import { useGroupStore } from "@/store/groupStore";
import type { PricingRule, Product } from "@/types/group";
import DiscountRuleFields, { shippingAllocationOptions } from "./discount-rule-fields";

const steps = ["基本資料", "商品設定", "優惠規則及確認"];

const noDiscount: DiscountRules = {
  freeShippingThreshold: null,
  shippingFee: 0,
  discountThreshold: null,
  discountAmount: 0,
  shippingAllocation: "ratio",
};

const createProduct = (): Product => ({
  id: crypto.randomUUID(),
  name: "",
  singlePrice: 0,
  bundlePrice: 0,
  unitsPerBundle: 1,
  maxBundles: 1,
});

const isPositiveInteger = (value: number) => Number.isSafeInteger(value) && value > 0;

/** 把表單上的優惠欄位轉成資料模型的優惠規則；門檻留空就不建立該規則。 */
function toPricingRules(rules: DiscountRules): PricingRule[] {
  return [
    ...(rules.freeShippingThreshold === null
      ? []
      : [{ type: "free_shipping" as const, threshold: rules.freeShippingThreshold }]),
    ...(rules.discountThreshold === null
      ? []
      : [
          {
            type: "amount_discount" as const,
            threshold: rules.discountThreshold,
            discountAmount: rules.discountAmount,
          },
        ]),
  ];
}

/** 檢查商品設定，回傳第一個錯誤訊息；null 代表全部正確。 */
function getProductsError(products: Product[]): string | null {
  if (products.length === 0) return "至少需要一項商品";
  if (products.some((product) => !product.name.trim())) return "請填寫每項商品的名稱";
  if (products.some((product) => product.bundlePrice <= 0)) return "請填寫每項商品的整組優惠價";

  return products.every(
    (product) => isPositiveInteger(product.unitsPerBundle) && isPositiveInteger(product.maxBundles),
  )
    ? null
    : "每組件數與最多組數必須是正整數";
}

export default function CreateGroupForm() {
  const isClient = useIsClient();

  if (!isClient)
    return (
      <Box sx={{ maxWidth: 1000, mx: "auto", my: "28px", minHeight: 520 }}>
        <Typography variant="h1">建立團購</Typography>
        <Typography role="status" color="textSecondary">
          載入表單中……
        </Typography>
      </Box>
    );

  return <CreateGroupWizard />;
}

export function CreateGroupWizard({ initialStep = 0 }: { initialStep?: number }) {
  const router = useRouter();
  const { groups, createGroup, isLoading, error } = useGroupStore();
  const [step, setStep] = useState(initialStep);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState(() => getDefaultDeadline(new Date()));
  const [products, setProducts] = useState(() => [createProduct()]);
  const [rules, setRules] = useState(noDiscount);
  const [formError, setFormError] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const getInfoError = () =>
    name.trim() ? getDeadlineError(deadline, new Date()) : "請填寫團購名稱";
  const updateProduct = (id: string, changes: Partial<Product>) =>
    setProducts(
      products.map((product) => (product.id === id ? { ...product, ...changes } : product)),
    );

  function goToStep(target: number) {
    const validators = [getInfoError, () => getProductsError(products)];
    for (let index = step; index < target; index++) {
      const message = validators[index]?.();
      if (message) {
        setStep(index);
        setFormError(message);

        return;
      }
    }
    setFormError("");
    setStep(target);
  }

  async function submit() {
    const infoError = getInfoError();
    if (infoError) {
      setStep(0);
      setFormError(infoError);

      return;
    }
    setFormError("");
    setHasSubmitted(true);
    const previousIds = new Set(groups.map((group) => group.id));
    const isCreated = await createGroup({
      name,
      description,
      deadline: new Date(deadline).toISOString(),
      products,
      pricingRules: toPricingRules(rules),
      shippingFee: rules.shippingFee,
      shippingAllocation: rules.shippingAllocation,
    });
    if (!isCreated) return;
    // API 將新團購附加在清單最後；排除送出前已知的代碼後取最後一筆。
    const group = useGroupStore
      .getState()
      .groups.filter((group) => !previousIds.has(group.id))
      .at(-1);
    router.push(group ? `/groups/${group.id}` : "/groups");
  }

  const deadlineText = Number.isFinite(new Date(deadline).getTime())
    ? `${formatGroupDeadline(deadline)} 截止`
    : "尚未設定截止時間";
  const message = formError || (hasSubmitted && error);

  return (
    <WizardLayout
      title="建立團購"
      steps={steps}
      currentStep={step}
      onStepChange={goToStep}
      onSubmit={() => void submit()}
      submitLabel={isLoading ? "建立中……" : "完成並建立"}
      isSubmitting={isLoading}
      error={
        message && (
          <Alert severity="error" sx={{ mt: "14px" }}>
            {message}
          </Alert>
        )
      }
      preview={
        <WizardPreview
          typeLabel="團購拼單"
          name={name.trim() || "未命名團購"}
          details={[deadlineText]}
          counts={[
            ["商品", `${products.length} 項`],
            [
              "免運門檻",
              rules.freeShippingThreshold === null
                ? "未設定"
                : formatMoney(rules.freeShippingThreshold),
            ],
            [
              "滿額折扣",
              rules.discountThreshold === null ? "未設定" : `−${formatMoney(rules.discountAmount)}`,
            ],
          ]}
          note="可選用滿額優惠及運費分攤。模擬團購在重新整理後會重設。"
        />
      }
    >
      {step === 0 && (
        <>
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            基本資料
          </Typography>
          <Box
            sx={{
              display: "grid",
              gap: "14px",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
            }}
          >
            <Field label="團購名稱 *">
              <TextField
                required
                value={name}
                placeholder="週末零食補給團"
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <Field label="截止時間 *">
              <TextField
                required
                type="datetime-local"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
              />
            </Field>
          </Box>
          <Field label="團購說明">
            <TextField
              multiline
              minRows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Field>
        </>
      )}
      {step === 1 && (
        <>
          <Typography variant="h3" component="h2">
            商品設定
          </Typography>
          <Notice>整組價格會依每組件數拆分成單件價格；最多組數決定可認購的總數量。</Notice>
          {products.map((product, index) => (
            <Box
              key={product.id}
              role="group"
              aria-label={`商品 ${index + 1}`}
              sx={{ borderBottom: 1, borderColor: "divider", mb: "14px" }}
            >
              <Box sx={{ display: "flex", alignItems: "flex-end", gap: "12px" }}>
                <Box sx={{ flex: 1 }}>
                  <Field label={`商品 ${index + 1} 名稱 *`}>
                    <TextField
                      required
                      value={product.name}
                      onChange={(event) => updateProduct(product.id, { name: event.target.value })}
                    />
                  </Field>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mb: "18px" }}
                  disabled={products.length === 1}
                  aria-label={`移除商品 ${index + 1}`}
                  onClick={() => setProducts(products.filter((item) => item.id !== product.id))}
                >
                  移除
                </Button>
              </Box>
              <Box
                sx={{
                  display: "grid",
                  columnGap: "14px",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(4, minmax(0, 1fr))",
                  },
                }}
              >
                <Field label="單件原價">
                  <MoneyInput
                    value={product.singlePrice}
                    onChange={(price) => updateProduct(product.id, { singlePrice: price ?? 0 })}
                  />
                </Field>
                <Field label="整組優惠價 *">
                  <MoneyInput
                    value={product.bundlePrice}
                    onChange={(price) => updateProduct(product.id, { bundlePrice: price ?? 0 })}
                  />
                </Field>
                <Field label="每組件數">
                  <TextField
                    type="number"
                    value={product.unitsPerBundle || ""}
                    slotProps={{ htmlInput: { min: 1, step: 1 } }}
                    onChange={(event) =>
                      updateProduct(product.id, { unitsPerBundle: Number(event.target.value) })
                    }
                  />
                </Field>
                <Field label="最多組數">
                  <TextField
                    type="number"
                    value={product.maxBundles || ""}
                    slotProps={{ htmlInput: { min: 1, step: 1 } }}
                    onChange={(event) =>
                      updateProduct(product.id, { maxBundles: Number(event.target.value) })
                    }
                  />
                </Field>
              </Box>
            </Box>
          ))}
          <Button
            variant="outlined"
            size="small"
            onClick={() => setProducts([...products, createProduct()])}
          >
            ＋ 新增商品
          </Button>
        </>
      )}
      {step === 2 && (
        <>
          <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
            優惠規則
          </Typography>
          <DiscountRuleFields rules={rules} onChange={setRules} />
          <Field label="運費分攤方式">
            <NativeSelect
              value={rules.shippingAllocation}
              options={shippingAllocationOptions}
              onChange={(shippingAllocation) => setRules({ ...rules, shippingAllocation })}
            />
          </Field>
          <Typography color="textSecondary" sx={{ mb: "10px" }}>
            優惠皆為選填，不設定也能成立團購。
          </Typography>
          <RouteButton href="/groups/calculator" target="_blank" variant="outlined" size="small">
            查看試算
          </RouteButton>
          <Typography variant="h3" sx={{ mt: "20px" }}>
            確認商品
          </Typography>
          {products.map((product) => (
            <Box
              key={product.id}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                py: "10px",
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Box>
                <b>{product.name}</b>
                <Typography variant="caption" color="textSecondary" component="p">
                  每組 {product.unitsPerBundle} 件・最多 {product.maxBundles} 組
                </Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <b>{formatMoney(product.bundlePrice)}</b>
                <Typography variant="caption" color="textSecondary" component="p">
                  每件 {formatMoney(product.bundlePrice / product.unitsPerBundle)}
                </Typography>
              </Box>
            </Box>
          ))}
        </>
      )}
    </WizardLayout>
  );
}
