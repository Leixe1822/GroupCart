"use client";

/**
 * 建立日常訂單的三步驟表單：基本資料 → 菜單設定 → 確認並建立。
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, TextField, Typography } from "@mui/material";
import Field from "@/components/shared/field";
import NativeSelect from "@/components/shared/native-select";
import RouteButton from "@/components/route-button";
import { useIsClient } from "@/components/shared/use-is-client";
import WizardLayout, { WizardPreview } from "@/components/shared/wizard-layout";
import { getDeadlineError, getDefaultDeadline } from "@/lib/deadline";
import {
  cloneMenuDraft,
  createDraftProduct,
  getMenuDraftError,
  resolveMenuProducts,
} from "@/lib/menuDraft";
import { dailyCategories, formatMoney } from "@/lib/dailyOrderPresentation";
import { formatGroupDeadline } from "@/lib/groupPresentation";
import { findBuiltInTemplate } from "@/mocks/menuTemplates";
import { useDailyOrderStore } from "@/store/dailyOrderStore";
import type { DailyCategory } from "@/types/dailyOrder";
import type { MenuDraft } from "@/types/menuTemplate";
import MenuEditor from "./menu-editor";
import GroupImageUploader from "@/components/groups/group-image-uploader";
import { compressImage, MAX_MENU_IMAGES, MAX_MENU_SOURCE_BYTES } from "@/lib/groupImages";

const steps = ["基本資料", "菜單設定", "確認並建立"];

const categoryOptions: [DailyCategory, string][] = [
  ["drink", dailyCategories.drink],
  ["lunch", dailyCategories.lunch],
  ["tea", dailyCategories.tea],
  ["other", dailyCategories.other],
];

interface BasicInfo {
  name: string;
  hostName: string;
  storeName: string;
  category: DailyCategory;
  deadline: string;
  note: string;
}

/** 有內建範本的分類先帶入範本，其餘從一個空白品項開始。 */
function createInitialMenu(category: DailyCategory): MenuDraft {
  const template = findBuiltInTemplate(category);

  return template
    ? cloneMenuDraft(template)
    : { products: [createDraftProduct()], sharedGroups: [] };
}

/** 檢查第一步的必填欄位與截止時間；null 代表可以進入下一步。 */
function getBasicInfoError(info: BasicInfo): string | null {
  if (!info.name.trim()) return "請填寫訂單名稱";
  if (!info.hostName.trim()) return "請填寫你的名字";
  if (!info.storeName.trim()) return "請填寫店家名稱";

  return getDeadlineError(info.deadline, new Date());
}

export default function CreateOrderForm({
  initialCategory = "other",
}: {
  initialCategory?: DailyCategory;
}) {
  // 預設截止時間與品項代碼依賴使用者裝置，因此等到客戶端才建立表單狀態。
  const isClient = useIsClient();

  if (!isClient)
    return (
      <Box sx={{ maxWidth: 1000, mx: "auto", my: "28px", minHeight: 520 }}>
        <Typography variant="h1">建立日常訂單</Typography>
        <Typography role="status" color="textSecondary">
          載入表單中……
        </Typography>
      </Box>
    );

  return <CreateOrderWizard initialCategory={initialCategory} />;
}

export function CreateOrderWizard({
  initialCategory,
  initialStep = 0,
}: {
  initialCategory: DailyCategory;
  initialStep?: number;
}) {
  const router = useRouter();
  const { createOrder, isLoading, error } = useDailyOrderStore();
  const [step, setStep] = useState(initialStep);

  const [info, setInfo] = useState<BasicInfo>(() => ({
    name: "",
    hostName: "",
    storeName: "",
    category: initialCategory,
    deadline: getDefaultDeadline(new Date()),
    note: "",
  }));
  const [menu, setMenu] = useState(() => createInitialMenu(initialCategory));
  const [isMenuEdited, setIsMenuEdited] = useState(false);
  const [menuImages, setMenuImages] = useState<string[]>([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [formError, setFormError] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  /** 回到前面步驟不檢查；往後則逐步驗證，停在第一個有問題的步驟。 */
  function goToStep(target: number) {
    const validators = [() => getBasicInfoError(info), () => getMenuDraftError(menu)];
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

  function changeCategory(category: DailyCategory) {
    setInfo({ ...info, category });
    // 菜單尚未編輯時才跟著分類更換範本，避免覆蓋已輸入的內容。
    if (!isMenuEdited) setMenu(createInitialMenu(category));
  }

  async function submit() {
    const infoError = getBasicInfoError(info);
    if (infoError) {
      setStep(0);
      setFormError(infoError);

      return;
    }
    setHasSubmitted(true);
    const id = await createOrder({
      ...info,
      deadline: new Date(info.deadline).toISOString(),
      products: resolveMenuProducts(menu),
      menuImages,
    });
    if (id) router.push(`/orders/${id}/manage`);
  }

  const deadlineText = Number.isFinite(new Date(info.deadline).getTime())
    ? `${formatGroupDeadline(info.deadline)} 截單`
    : "尚未設定截止時間";
  const message = formError || (hasSubmitted && error);

  return (
    <WizardLayout
      title="建立日常訂單"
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
          typeLabel={`日常集體訂購・${dailyCategories[info.category]}`}
          name={info.name.trim() || "未命名訂單"}
          details={[info.storeName.trim() || "尚未設定店家", deadlineText]}
          counts={[
            ["菜單品項", `${menu.products.length} 項`],
            ["客製化群組", `${menu.sharedGroups.length} 組`],
          ]}
          note="一般日常訂購不必設定成團門檻。"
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
            <Field label="訂單名稱 *">
              <TextField
                required
                value={info.name}
                placeholder="今日下午茶"
                onChange={(event) => setInfo({ ...info, name: event.target.value })}
              />
            </Field>
            <Field label="你的名字（發起人）*">
              <TextField
                required
                value={info.hostName}
                placeholder="例如：Lexie"
                onChange={(event) => setInfo({ ...info, hostName: event.target.value })}
                slotProps={{ htmlInput: { maxLength: 40 } }}
              />
            </Field>
            <Field label="店家名稱 *">
              <TextField
                required
                value={info.storeName}
                placeholder="五十嵐"
                onChange={(event) => setInfo({ ...info, storeName: event.target.value })}
              />
            </Field>
            <Field label="分類">
              <NativeSelect
                value={info.category}
                options={categoryOptions}
                onChange={changeCategory}
              />
            </Field>
            <Field label="截單時間 *">
              <TextField
                required
                type="datetime-local"
                value={info.deadline}
                onChange={(event) => setInfo({ ...info, deadline: event.target.value })}
              />
            </Field>
          </Box>
          <Field label="訂單備註">
            <TextField
              multiline
              minRows={3}
              value={info.note}
              onChange={(event) => setInfo({ ...info, note: event.target.value })}
            />
          </Field>

          {/* 內容是按鈕與縮圖，用 div 避免點文字時誤觸按鈕 */}
          <Field label={`菜單照片（選填，最多 ${MAX_MENU_IMAGES} 張）`} component="div">
            <GroupImageUploader
              images={menuImages}
              onChange={setMenuImages}
              maxImages={MAX_MENU_IMAGES}
              processFile={compressImage}
              hasCover={false}
              maxFileBytes={MAX_MENU_SOURCE_BYTES}
              onBusyChange={setIsProcessingImages}
            />
          </Field>
        </>
      )}
      {step === 1 && (
        <MenuEditor
          draft={menu}
          category={info.category}
          onChange={(draft) => {
            setMenu(draft);
            setIsMenuEdited(true);
            setFormError("");
          }}
        />
      )}
      {step === 2 && <ConfirmStep info={info} menu={menu} deadlineText={deadlineText} />}
    </WizardLayout>
  );
}

function ConfirmStep({
  info,
  menu,
  deadlineText,
}: {
  info: BasicInfo;
  menu: MenuDraft;
  deadlineText: string;
}) {
  const details = [
    ["訂單名稱", info.name],
    ["發起人", info.hostName],
    ["店家名稱", info.storeName],
    ["分類", dailyCategories[info.category]],
    ["截單時間", deadlineText],
    ["訂單備註", info.note.trim() || "無"],
  ];
  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    py: "10px",
    borderBottom: 1,
    borderColor: "divider",
  };

  return (
    <>
      <Typography variant="h3" component="h2" sx={{ mb: "10px" }}>
        確認訂單內容
      </Typography>
      <Box component="dl" sx={{ m: 0 }}>
        {details.map(([label, value]) => (
          <Box key={label} sx={rowStyle}>
            <Box component="dt" sx={{ color: "text.secondary", flexShrink: 0 }}>
              {label}
            </Box>
            <Box component="dd" sx={{ m: 0, textAlign: "right" }}>
              {value}
            </Box>
          </Box>
        ))}
      </Box>
      <Typography variant="h3" sx={{ mt: "20px" }}>
        菜單
      </Typography>
      {resolveMenuProducts(menu).map((product) => (
        <Box key={product.id} sx={rowStyle}>
          <Box>
            <b>{product.name}</b>
            <Typography variant="caption" color="textSecondary" component="p">
              {product.optionGroups.map((group) => group.name).join("・") || "無客製化選項"}
            </Typography>
          </Box>
          <b>{formatMoney(product.price)}</b>
        </Box>
      ))}
      <Typography color="textSecondary" sx={{ mt: "15px", mb: "10px" }}>
        建立後即可分享連結。運費與優惠為團購功能，不影響一般訂餐成立。
      </Typography>
      <RouteButton href="/groups/calculator" target="_blank" variant="outlined" size="small">
        查看試算
      </RouteButton>
    </>
  );
}
