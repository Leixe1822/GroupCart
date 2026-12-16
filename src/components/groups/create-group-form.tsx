"use client";

/**
 * 建立團購的三步驟表單：基本資料 → 商品設定 → 優惠規則及確認。
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, FormControlLabel, Switch, TextField, Typography } from "@mui/material";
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
import { MAX_GROUP_IMAGES } from "@/lib/groupImages";
import GroupImageUploader from "./group-image-uploader";

const steps = ["基本資料", "商品設定", "優惠及確認"];

/** 一般商品預設的數量上限，發起人可自行修改。 */
const DEFAULT_MAX_QUANTITY = 99;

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
  maxBundles: DEFAULT_MAX_QUANTITY,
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

/**
 * 把表單上的商品轉成送出的資料：
 * - 一般商品：一組就是 1 件，價格等於單價
 * - 組合商品：整組優惠價留空時，以「單價 × 每組件數」計算
 */
function normalizeProduct(product: Product, isBundle: boolean): Product {
  const unitsPerBundle = isBundle ? product.unitsPerBundle : 1;
  const bundlePrice =
    isBundle && product.bundlePrice > 0
      ? product.bundlePrice
      : product.singlePrice * unitsPerBundle;

  return { ...product, name: product.name.trim(), unitsPerBundle, bundlePrice };
}

/** 檢查商品設定，回傳第一個錯誤訊息；null 代表全部正確。 */
function getProductsError(products: Product[], bundleIds: Set<string>): string | null {
  if (products.length === 0) return "至少需要一項商品";
  if (products.some((product) => !product.name.trim())) return "請填寫每項商品的名稱";

  for (const product of products) {
    const isBundle = bundleIds.has(product.id);

    if (isBundle && (!isPositiveInteger(product.unitsPerBundle) || product.unitsPerBundle < 2))
      return `「${product.name}」是組合商品，每組至少要 2 件`;
    if (normalizeProduct(product, isBundle).bundlePrice <= 0)
      return `請填寫「${product.name}」的單價`;
    if (!isPositiveInteger(product.maxBundles))
      return isBundle ? "最多組數必須是正整數" : "數量上限必須是正整數";
  }

  return null;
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
  // 有開啟「組合優惠」的商品代碼；沒開的就是一般商品
  const [bundleIds, setBundleIds] = useState<Set<string>>(() => new Set());
  // 預設不設優惠：一般團購直接確認送出即可
  const [hasDiscount, setHasDiscount] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [formError, setFormError] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const getInfoError = () =>
    name.trim() ? getDeadlineError(deadline, new Date()) : "請填寫團購名稱";
  const updateProduct = (id: string, changes: Partial<Product>) =>
    setProducts(
      products.map((product) => (product.id === id ? { ...product, ...changes } : product)),
    );

  // 切換組合優惠：開啟時預設 2 件一組、1 組；關閉時回到一般商品
  function toggleBundle(product: Product, isBundle: boolean) {
    const next = new Set(bundleIds);
    if (isBundle) next.add(product.id);
    else next.delete(product.id);
    setBundleIds(next);

    updateProduct(
      product.id,
      isBundle
        ? { unitsPerBundle: Math.max(2, product.unitsPerBundle), maxBundles: 1 }
        : { unitsPerBundle: 1, bundlePrice: 0, maxBundles: DEFAULT_MAX_QUANTITY },
    );
  }

  // 移除商品：只刪商品本身和它的組合標記。
  // 不能呼叫 toggleBundle，它會用移除前的清單再更新一次，把商品寫回來。
  function removeProduct(id: string) {
    setProducts(products.filter((product) => product.id !== id));

    const next = new Set(bundleIds);
    next.delete(id);
    setBundleIds(next);
  }

  // 關閉優惠時清空所有優惠欄位，避免送出看不到的設定
  function toggleDiscount(isOn: boolean) {
    setHasDiscount(isOn);
    if (!isOn) setRules(noDiscount);
  }

  const normalizedProducts = products.map((product) =>
    normalizeProduct(product, bundleIds.has(product.id)),
  );

  function goToStep(target: number) {
    const validators = [getInfoError, () => getProductsError(products, bundleIds)];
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
    const productsError = getProductsError(products, bundleIds);
    if (productsError) {
      setStep(1);
      setFormError(productsError);

      return;
    }
    setFormError("");
    setHasSubmitted(true);
    const previousIds = new Set(groups.map((group) => group.id));
    const isCreated = await createGroup({
      name,
      description,
      deadline: new Date(deadline).toISOString(),
      products: normalizedProducts,
      pricingRules: toPricingRules(rules),
      shippingFee: rules.shippingFee,
      shippingAllocation: rules.shippingAllocation,
      images,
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
      isBusy={isProcessingImages}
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
            ["照片", `${images.length} 張`],
            ["優惠", hasDiscount ? "已設定" : "無"],
          ]}
          note="優惠與運費為選填，一般團購可以直接建立。模擬團購在重新整理後會重設。"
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

          {/* 內容是按鈕與縮圖，用 div 避免點文字時誤觸第一顆按鈕 */}
          <Field label={`商品照片（選填，最多 ${MAX_GROUP_IMAGES} 張）`} component="div">
            <GroupImageUploader
              images={images}
              onChange={setImages}
              onBusyChange={setIsProcessingImages}
            />
          </Field>
        </>
      )}
      {step === 1 && (
        <>
          <Typography variant="h3" component="h2">
            商品設定
          </Typography>
          <Notice>
            一般商品填名稱和單價就好。如果是「6 入一組才有優惠」這類商品，再開啟「組合優惠」。
          </Notice>

          {products.map((product, index) => {
            const isBundle = bundleIds.has(product.id);

            return (
              <Box
                key={product.id}
                role="group"
                aria-label={`商品 ${index + 1}`}
                sx={{ borderBottom: 1, borderColor: "divider", mb: "14px", pb: "6px" }}
              >
                <Box sx={{ display: "flex", alignItems: "flex-end", gap: "12px" }}>
                  <Box sx={{ flex: 1 }}>
                    <Field label={`商品 ${index + 1} 名稱 *`}>
                      <TextField
                        required
                        value={product.name}
                        onChange={(event) =>
                          updateProduct(product.id, { name: event.target.value })
                        }
                      />
                    </Field>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ mb: "18px" }}
                    disabled={products.length === 1}
                    aria-label={`移除商品 ${index + 1}`}
                    onClick={() => removeProduct(product.id)}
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
                      sm: isBundle ? "repeat(4, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))",
                    },
                  }}
                >
                  <Field label="單價 *">
                    <MoneyInput
                      value={product.singlePrice}
                      onChange={(price) => updateProduct(product.id, { singlePrice: price ?? 0 })}
                    />
                  </Field>

                  {isBundle ? (
                    <>
                      <Field label="每組件數">
                        <TextField
                          type="number"
                          value={product.unitsPerBundle || ""}
                          slotProps={{ htmlInput: { min: 2, step: 1 } }}
                          onChange={(event) =>
                            updateProduct(product.id, {
                              unitsPerBundle: Number(event.target.value),
                            })
                          }
                        />
                      </Field>
                      <Field label="整組優惠價（選填）">
                        <MoneyInput
                          isOptional
                          value={product.bundlePrice || null}
                          onChange={(price) =>
                            updateProduct(product.id, { bundlePrice: price ?? 0 })
                          }
                        />
                      </Field>
                      <Field label="最多開幾組">
                        <TextField
                          type="number"
                          value={product.maxBundles || ""}
                          slotProps={{ htmlInput: { min: 1, step: 1 } }}
                          onChange={(event) =>
                            updateProduct(product.id, { maxBundles: Number(event.target.value) })
                          }
                        />
                      </Field>
                    </>
                  ) : (
                    <Field label="數量上限（件）">
                      <TextField
                        type="number"
                        value={product.maxBundles || ""}
                        slotProps={{ htmlInput: { min: 1, step: 1 } }}
                        onChange={(event) =>
                          updateProduct(product.id, { maxBundles: Number(event.target.value) })
                        }
                      />
                    </Field>
                  )}
                </Box>

                <FormControlLabel
                  control={
                    <Switch
                      checked={isBundle}
                      onChange={(event) => toggleBundle(product, event.target.checked)}
                    />
                  }
                  label="組合優惠（例：6 入一組 NT$500，大家湊滿整組才成立）"
                />
                {isBundle && (
                  <Typography variant="caption" color="textSecondary" component="p">
                    整組優惠價留空，會以「單價 × 每組件數」計算。
                  </Typography>
                )}
              </Box>
            );
          })}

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
            優惠（選填）
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={hasDiscount}
                onChange={(event) => toggleDiscount(event.target.checked)}
              />
            }
            label="這次有滿額免運、滿額折扣或運費要分攤"
          />
          <Typography color="textSecondary" sx={{ mb: "10px" }}>
            一般團購不用開啟，直接確認商品並建立即可。
          </Typography>

          {hasDiscount && (
            <>
              <DiscountRuleFields rules={rules} onChange={setRules} />
              <Field label="運費分攤方式">
                <NativeSelect
                  value={rules.shippingAllocation}
                  options={shippingAllocationOptions}
                  onChange={(shippingAllocation) => setRules({ ...rules, shippingAllocation })}
                />
              </Field>
              <RouteButton
                href="/groups/calculator"
                target="_blank"
                variant="outlined"
                size="small"
              >
                查看試算
              </RouteButton>
            </>
          )}

          <Typography variant="h3" sx={{ mt: "20px" }}>
            確認商品
          </Typography>
          {normalizedProducts.map((product) => (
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
                <b>{product.name || "未命名商品"}</b>
                <Typography variant="caption" color="textSecondary" component="p">
                  {product.unitsPerBundle > 1
                    ? `組合優惠・每組 ${product.unitsPerBundle} 件・最多 ${product.maxBundles} 組`
                    : `一般商品・上限 ${product.maxBundles} 件`}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <b>
                  {product.unitsPerBundle > 1
                    ? `${formatMoney(product.bundlePrice)}／組`
                    : `${formatMoney(product.bundlePrice)}／件`}
                </b>
                {product.unitsPerBundle > 1 && (
                  <Typography variant="caption" color="textSecondary" component="p">
                    每件 {formatMoney(product.bundlePrice / product.unitsPerBundle)}
                  </Typography>
                )}
              </Box>
            </Box>
          ))}
        </>
      )}
    </WizardLayout>
  );
}
