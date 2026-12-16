/**
 * 團購的資料格式驗證（Zod）：商品、優惠規則、訂單與整份初始資料。
 */

import { z } from "zod";
import { MAX_GROUP_IMAGES, MAX_IMAGE_BYTES } from "./groupImages";

// 保留既有匯入入口，實作依格式驗證與業務驗證分檔。
export { assertGroupOpen, validateOrderBusiness } from "./orderValidation";

const objectValidationError = { error: "輸入資料格式不正確，必須是物件" };

// ---- 共用欄位規則 ----
const nameSchema = z.string({ error: "請輸入文字" }).trim().min(1, "名稱不可為空白");

const idSchema = z.string({ error: "識別碼必須是文字" }).trim().min(1, "識別碼不可為空白");

const moneySchema = z
  .number({ error: "金額必須是數字" })
  .int("金額必須是安全整數")
  .min(0, "金額不可為負數");

const quantitySchema = z
  .number({ error: "數量必須是數字" })
  .int("數量必須是安全整數")
  .positive("數量必須大於零");

/** 商品：單價、組合價、每組件數與最多組數；容量不能超出安全整數。 */
export const productSchema = z
  .object(
    {
      id: idSchema,
      name: nameSchema,
      singlePrice: moneySchema,
      bundlePrice: moneySchema,
      unitsPerBundle: quantitySchema,
      maxBundles: quantitySchema,
    },
    objectValidationError,
  )
  .refine(
    (product) => Number.isSafeInteger(product.unitsPerBundle * product.maxBundles),
    "商品總數量超出安全整數範圍",
  );

/** 參團條件：無條件，或指定商品的最高可接受單價。 */
export const joinConditionSchema = z.discriminatedUnion(
  "type",
  [
    z.object({ type: z.literal("unconditional") }, objectValidationError),
    z.object(
      {
        type: z.literal("max_unit_price"),
        productId: idSchema,
        maxUnitPrice: moneySchema,
      },
      objectValidationError,
    ),
  ],
  { error: "參團條件類型無效" },
);

/** 優惠規則：階梯價、滿額折扣、免運三種。 */
export const pricingRuleSchema = z.discriminatedUnion(
  "type",
  [
    z.object(
      {
        type: z.literal("tiered_price"),
        productId: idSchema,
        tiers: z
          .array(
            z.object(
              {
                minQuantity: quantitySchema,
                unitPrice: moneySchema,
              },
              objectValidationError,
            ),
            { error: "價格級距必須是陣列" },
          )
          .min(1, "至少需要一個價格級距")
          .refine((tiers) => {
            let previousThreshold = 0;
            for (const tier of tiers) {
              if (tier.minQuantity <= previousThreshold) return false;
              previousThreshold = tier.minQuantity;
            }

            return true;
          }, "價格級距門檻必須遞增且不可重複"),
      },
      objectValidationError,
    ),
    z
      .object(
        {
          type: z.literal("amount_discount"),
          threshold: moneySchema,
          discountAmount: moneySchema,
        },
        objectValidationError,
      )
      .refine((rule) => rule.discountAmount <= rule.threshold, "折扣金額不可大於滿額門檻"),
    z.object(
      {
        type: z.literal("free_shipping"),
        threshold: moneySchema,
      },
      objectValidationError,
    ),
  ],
  { error: "優惠規則類型無效" },
);

/** 建立團購的輸入格式，另外檢查商品與優惠規則不重複。 */
// 只接受 JPG／PNG／WebP 的 base64 data URL：擋掉 SVG、外部網址與 javascript: 等可能執行程式碼的內容
const IMAGE_DATA_URL_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

// base64 編碼後的長度約為原檔的 4/3 倍，另外保留開頭格式字串的空間
const MAX_IMAGE_DATA_URL_LENGTH = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 64;

/** 圖片 data URL：只接受 JPG、PNG、WebP，團購照片與菜單照片共用。 */
export const imageDataUrlSchema = z
  .string({ error: "圖片格式不正確" })
  .max(MAX_IMAGE_DATA_URL_LENGTH, "每張圖片不可超過 2 MB")
  .regex(IMAGE_DATA_URL_PATTERN, "只接受 JPG、PNG 或 WebP 圖片");

export const createGroupSchema = z
  .object(
    {
      name: nameSchema,
      description: z.string({ error: "描述必須是文字" }),
      hostId: idSchema,
      deadline: z.iso.datetime({
        offset: true,
        error: "截止時間必須是含時區的 ISO 8601 格式",
      }),
      products: z.array(productSchema, { error: "商品清單必須是陣列" }).min(1, "至少需要一項商品"),
      pricingRules: z.array(pricingRuleSchema, { error: "優惠規則必須是陣列" }),
      shippingFee: moneySchema,
      shippingAllocation: z.enum(["ratio", "equal"], { error: "運費分攤方式無效" }).optional(),
      images: z
        .array(imageDataUrlSchema, { error: "圖片清單必須是陣列" })
        .max(MAX_GROUP_IMAGES, `最多上傳 ${MAX_GROUP_IMAGES} 張照片`)
        .optional(),
    },
    objectValidationError,
  )
  .superRefine((group, context) => {
    const productIds = group.products.map((product) => product.id);
    if (new Set(productIds).size !== productIds.length) {
      context.addIssue({
        code: "custom",
        message: "商品識別碼不可重複",
      });
    }
    const ruleKeys = group.pricingRules.map((rule) => {
      if (rule.type === "tiered_price") return `${rule.type}:${rule.productId}`;

      return rule.type;
    });
    if (new Set(ruleKeys).size !== ruleKeys.length) {
      context.addIssue({
        code: "custom",
        message: "同類優惠規則不可重複設定",
      });
    }
    for (const rule of group.pricingRules) {
      if (rule.type === "tiered_price" && !productIds.includes(rule.productId)) {
        context.addIssue({
          code: "custom",
          message: "優惠規則指定的商品不存在",
        });
      }
    }
  });

/** 訂單中的一項商品與數量。 */
export const orderItemSchema = z.object(
  {
    productId: idSchema,
    quantity: quantitySchema,
  },
  objectValidationError,
);

/** 修改訂單的輸入格式：同一商品不能重複，價格條件必須指定訂單中的商品。 */
export const updateOrderSchema = z
  .object(
    {
      items: z
        .array(orderItemSchema, { error: "認購項目必須是陣列" })
        .min(1, "至少需要認購一項商品"),
      condition: joinConditionSchema,
    },
    objectValidationError,
  )
  .superRefine((order, context) => {
    const productIds = order.items.map((item) => item.productId);
    if (new Set(productIds).size !== productIds.length) {
      context.addIssue({
        code: "custom",
        message: "同一商品不可重複列入訂單",
      });
    }
    if (
      order.condition.type === "max_unit_price" &&
      !productIds.includes(order.condition.productId)
    ) {
      context.addIssue({
        code: "custom",
        message: "價格條件必須指定訂單中的商品",
      });
    }
  });

export const createOrderSchema = updateOrderSchema.safeExtend({
  groupId: idSchema,
  memberId: idSchema,
});

/** 初始化只檢查資料一致性，不要求歷史團購仍可認購。 */
export const groupSnapshotSchema = z
  .object(
    {
      groups: z.array(
        createGroupSchema.safeExtend({
          id: idSchema,
          status: z.enum(["open", "closed", "completed", "cancelled"], { error: "團購狀態無效" }),
        }),
        { error: "團購清單必須是陣列" },
      ),
      members: z.array(
        z.object(
          {
            id: idSchema,
            nickname: nameSchema,
          },
          objectValidationError,
        ),
        { error: "團員清單必須是陣列" },
      ),
      orders: z.array(
        createOrderSchema.safeExtend({
          id: idSchema,
          status: z.enum(["pending", "confirmed", "cancelled"], { error: "訂單狀態無效" }),
        }),
        { error: "訂單清單必須是陣列" },
      ),
    },
    objectValidationError,
  )
  .superRefine((snapshot, context) => {
    const addIssue = (message: string) =>
      context.addIssue({
        code: "custom",
        message,
      });
    for (const records of [snapshot.groups, snapshot.members, snapshot.orders]) {
      if (new Set(records.map((record) => record.id)).size !== records.length) {
        addIssue("同類資料的識別碼不可重複");
      }
    }
    const memberIds = new Set(snapshot.members.map((member) => member.id));
    // 逐筆扣除剩餘容量，避免先累加不可信數量而超出安全整數範圍。
    const remainingByGroup = new Map(
      snapshot.groups.map((group) => [
        group.id,
        new Map(
          group.products.map((product) => [
            product.id,
            product.unitsPerBundle * product.maxBundles,
          ]),
        ),
      ]),
    );
    for (const group of snapshot.groups) {
      if (!memberIds.has(group.hostId)) {
        addIssue("團購主揪不存在");
      }
    }
    for (const order of snapshot.orders) {
      if (!memberIds.has(order.memberId)) {
        addIssue("訂單團員不存在");
      }
      const remainingByProduct = remainingByGroup.get(order.groupId);
      if (!remainingByProduct) {
        addIssue("訂單團購不存在");
        continue;
      }
      for (const item of order.items) {
        const remainingQuantity = remainingByProduct.get(item.productId);
        if (remainingQuantity === undefined) {
          addIssue("訂單商品不存在於所屬團購");
          continue;
        }
        if (order.status === "cancelled") {
          continue;
        }
        if (item.quantity > remainingQuantity) {
          addIssue("有效訂單認購總量超過商品容量");
          continue;
        }
        remainingByProduct.set(item.productId, remainingQuantity - item.quantity);
      }
    }
  });

/** 保留 schema 提供的繁體中文錯誤，不以訊息字元推測語言。 */
export function parseInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues[0]?.message;
    throw new Error(message ?? "輸入資料格式不正確，請檢查必填欄位與資料類型");
  }

  return result.data;
}
