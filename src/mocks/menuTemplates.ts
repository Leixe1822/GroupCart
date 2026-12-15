/**
 * 內建的菜單範本（飲料、便當等），建立訂單時可直接套用。
 */

import type { DailyCategory, OptionGroup } from "@/types/dailyOrder";
import type { MenuTemplate } from "@/types/menuTemplate";

type OptionSeed = [name: string, extraPrice?: number];

function createGroup(
  id: string,
  name: string,
  selection: OptionGroup["selection"],
  options: OptionSeed[],
  defaultIndex?: number,
): OptionGroup {
  const values = options.map(([optionName, extraPrice = 0], index) => ({
    id: `${id}-${index + 1}`,
    name: optionName,
    extraPrice,
  }));

  return {
    id,
    name,
    selection,
    required: selection === "single",
    defaultValueIds: defaultIndex === undefined ? [] : [values[defaultIndex].id],
    values,
  };
}

const createProducts = (prefix: string, items: [name: string, price: number][]) =>
  items.map(([name, price], index) => ({
    id: `${prefix}-${index + 1}`,
    name,
    price,
    overrides: {},
  }));

/** 內建範本只提供常見品項的起始內容，名稱與價格皆可修改，不代表特定店家的實際售價。 */
export const builtInMenuTemplates: MenuTemplate[] = [
  {
    id: "built-in-drink",
    name: "飲料店常用範本",
    category: "drink",
    products: createProducts("drink", [
      ["珍珠奶茶", 6500],
      ["四季春茶", 3500],
      ["鮮奶紅茶", 6000],
    ]),
    sharedGroups: [
      createGroup("size", "杯型", "single", [["中杯"], ["大杯", 1000]], 1),
      createGroup(
        "sugar",
        "甜度",
        "single",
        [["正常糖"], ["少糖"], ["半糖"], ["微糖"], ["無糖"]],
        3,
      ),
      createGroup("ice", "冰量", "single", [["正常冰"], ["少冰"], ["微冰"], ["去冰"], ["溫熱"]], 1),
      createGroup("topping", "額外加料", "multiple", [
        ["珍珠", 1000],
        ["椰果", 1000],
        ["布丁", 1000],
      ]),
    ],
  },
  {
    id: "built-in-lunch",
    name: "便當店常用範本",
    category: "lunch",
    products: createProducts("lunch", [
      ["雞腿便當", 11000],
      ["排骨便當", 10000],
      ["素食便當", 9000],
    ]),
    sharedGroups: [
      createGroup("rice", "飯量", "single", [["正常"], ["半飯"], ["加飯", 1000]], 0),
      createGroup("spicy", "辣度", "single", [["不辣"], ["小辣"]], 0),
    ],
  },
];

export function findBuiltInTemplate(category: DailyCategory): MenuTemplate | undefined {
  return builtInMenuTemplates.find((template) => template.category === category);
}
