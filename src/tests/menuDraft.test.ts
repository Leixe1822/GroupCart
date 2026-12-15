import { describe, expect, test } from "vitest";
import {
  cloneMenuDraft,
  createDraftProduct,
  getMenuDraftError,
  removeSharedGroup,
  resolveMenuProducts,
  setProductOverride,
} from "@/lib/menuDraft";
import { getImportRowError, parseMenuPrice, parseMenuText } from "@/lib/menuImport";
import { getDeadlineError, getDefaultDeadline } from "@/lib/deadline";
import {
  dailyOrderInputSchema,
  estimateUnitPrice,
  getMissingGroupNames,
  reconcileSelections,
} from "@/lib/dailyOrderValidation";
import { builtInMenuTemplates, findBuiltInTemplate } from "@/mocks/menuTemplates";
import { createMenuTemplateApi } from "@/services/menuTemplateApi";
import { createMenuTemplateStore } from "@/store/menuTemplateStore";

function getDrinkDraft() {
  const template = findBuiltInTemplate("drink");
  if (!template) throw new Error("缺少飲料範本");

  return cloneMenuDraft(template);
}

describe("共用客製化群組與品項覆寫", () => {
  test("共用群組套用整份菜單，未選取的選項仍保留給參與者", () => {
    const products = resolveMenuProducts(getDrinkDraft());
    expect(products).toHaveLength(3);
    for (const product of products) {
      expect(product.optionGroups.map((group) => group.name)).toEqual([
        "杯型",
        "甜度",
        "冰量",
        "額外加料",
      ]);
      expect(product.optionGroups[1].values).toHaveLength(5);
      expect(product.optionGroups[1].defaultValueIds).toEqual(["sugar-4"]);
    }
  });

  test("單一品項可固定甜度、調整大杯加價或不提供冰量，不影響其他品項", () => {
    let draft = getDrinkDraft();
    const [size, sugar, ice] = draft.sharedGroups;
    const productId = draft.products[0].id;
    draft = setProductOverride(draft, productId, sugar.id, {
      ...sugar,
      values: [sugar.values[0]],
      defaultValueIds: [sugar.values[0].id],
    });
    draft = setProductOverride(draft, productId, size.id, {
      ...size,
      values: [size.values[0], { ...size.values[1], extraPrice: 1500 }],
    });
    draft = setProductOverride(draft, productId, ice.id, null);
    const [changed, untouched] = resolveMenuProducts(draft);
    expect(changed.optionGroups.map((group) => group.id)).toEqual(["size", "sugar", "topping"]);
    expect(changed.optionGroups[0].values[1].extraPrice).toBe(1500);
    expect(changed.optionGroups[1].values).toHaveLength(1);
    expect(untouched.optionGroups).toHaveLength(4);
    expect(untouched.optionGroups[0].values[1].extraPrice).toBe(1000);
    const restored = setProductOverride(draft, productId, ice.id, undefined);
    expect(resolveMenuProducts(restored)[0].optionGroups).toHaveLength(4);
  });

  test("移除共用群組會清除各品項覆寫", () => {
    const draft = getDrinkDraft();
    const next = removeSharedGroup(
      setProductOverride(draft, draft.products[0].id, "ice", null),
      "ice",
    );
    expect(next.products[0].overrides).toEqual({});
    expect(next.sharedGroups.map((group) => group.id)).not.toContain("ice");
  });

  test.each(builtInMenuTemplates.map((template) => [template.name, template] as const))(
    "內建範本「%s」可直接通過建立訂單驗證",
    (_name, template) => {
      expect(getMenuDraftError(template)).toBeNull();
      expect(
        dailyOrderInputSchema.safeParse({
          name: "測試",
          storeName: "測試店",
          category: template.category,
          deadline: "2030-01-01T00:00:00Z",
          note: "",
          products: resolveMenuProducts(template),
        }).success,
      ).toBe(true);
    },
  );

  test("未填品名、空菜單與空選項會指出問題", () => {
    expect(getMenuDraftError({ products: [], sharedGroups: [] })).toContain("至少需要一個菜單品項");
    expect(getMenuDraftError({ products: [createDraftProduct()], sharedGroups: [] })).toContain(
      "名稱",
    );
    const draft = getDrinkDraft();
    draft.sharedGroups[0].values = [];
    expect(getMenuDraftError(draft)).toContain("杯型");
  });
});

describe("切換品項後重新檢查選項", () => {
  const [first, second] = resolveMenuProducts(getDrinkDraft());
  test("仍適用的選擇保留，已不提供的選項改回預設", () => {
    const previous = {
      size: ["size-1"],
      sugar: ["sugar-5"],
      ice: ["ice-2"],
      topping: ["topping-1"],
      removed: ["x"],
    };
    const limited = {
      ...second,
      optionGroups: second.optionGroups
        .filter((group) => group.id !== "ice")
        .map((group) =>
          group.id === "sugar"
            ? { ...group, values: [group.values[0]], defaultValueIds: ["sugar-1"] }
            : group,
        ),
    };
    expect(reconcileSelections(limited, previous)).toEqual({
      size: ["size-1"],
      sugar: ["sugar-1"],
      topping: ["topping-1"],
    });
  });
  test("即時單價包含所有加價，必填未選會列出群組", () => {
    expect(
      estimateUnitPrice(first, { size: ["size-2"], topping: ["topping-1", "topping-2"] }),
    ).toBe(6500 + 3000);
    expect(getMissingGroupNames(first, { size: ["size-2"] })).toEqual(["甜度", "冰量"]);
  });
});

describe("批次貼上菜單", () => {
  test("支援逗號、全形逗號、Tab、標題列、引號與空行", () => {
    const rows = parseMenuText(
      '品名,價格\n珍珠奶茶,65\r\n\n四季春茶，35\n鮮奶紅茶\tNT$60\n"紅茶,特大",1,200',
    );
    expect(rows.map((row) => [row.name, row.priceText])).toEqual([
      ["珍珠奶茶", "65"],
      ["四季春茶", "35"],
      ["鮮奶紅茶", "NT$60"],
      ["紅茶,特大", "1 200"],
    ]);
    expect(rows[0].line).toBe(2);
    expect(getImportRowError(rows[3])).toBe("價格無效");
  });
  test("無效的行保留並指出原因", () => {
    expect(parseMenuText("只有品名\n,50\n茶,-5").map(getImportRowError)).toEqual([
      "價格無效",
      "缺少品名",
      "價格無效",
    ]);
    expect(parseMenuText("  \n")).toEqual([]);
  });
  test.each([
    ["65", 6500],
    ["NT$1,200", 120000],
    ["12.5", 1250],
    ["35 元", 3500],
    ["0", 0],
    ["abc", null],
    ["-1", null],
    ["1.234", null],
    ["", null],
  ])("價格「%s」轉為 %s", (text, expected) => {
    expect(parseMenuPrice(text)).toBe(expected);
  });
});

describe("預設截止時間", () => {
  test("至少兩小時後並進位到半點，跨日仍正確", () => {
    expect(getDefaultDeadline(new Date(2030, 0, 1, 10, 5))).toBe("2030-01-01T12:30");
    expect(getDefaultDeadline(new Date(2030, 0, 1, 10, 0))).toBe("2030-01-01T12:00");
    expect(getDefaultDeadline(new Date(2030, 11, 31, 23, 10))).toBe("2031-01-01T01:30");
  });
  test("拒絕空白、無效與過去時間", () => {
    const now = new Date(2030, 0, 1, 10, 0);
    expect(getDeadlineError("", now)).toContain("有效");
    expect(getDeadlineError("2030-01-01T10:00", now)).toContain("晚於");
    expect(getDeadlineError("2030-01-01T10:01", now)).toBeNull();
  });
});

describe("常用菜單範本", () => {
  test("儲存後可重新載入、刪除，且資料彼此隔離", async () => {
    let saved: string | null = null;
    const storage = {
      read: () => saved,
      write: (value: string) => {
        saved = value;
      },
    };
    const api = createMenuTemplateApi({ delayMs: 0, storage });
    const [template] = await api.save({ ...getDrinkDraft(), name: "公司常訂", category: "drink" });
    template.name = "外部修改";
    const restored = createMenuTemplateApi({ delayMs: 0, storage });
    expect((await restored.list())[0].name).toBe("公司常訂");
    expect(await restored.remove(template.id)).toEqual([]);
  });
  test("無效範本與失敗請求不寫入資料，Store 呈現錯誤", async () => {
    const api = createMenuTemplateApi({ delayMs: 0 });
    const store = createMenuTemplateStore(api);
    expect(
      await store
        .getState()
        .saveTemplate({ products: [], sharedGroups: [], name: "空白", category: "other" }),
    ).toBe(false);
    expect(store.getState().error).toContain("至少需要一個");
    api.failNext("save");
    expect(
      await store.getState().saveTemplate({ ...getDrinkDraft(), name: "範本", category: "drink" }),
    ).toBe(false);
    expect(store.getState().error).toContain("模擬 API");
    expect(await api.list()).toEqual([]);
  });
});
