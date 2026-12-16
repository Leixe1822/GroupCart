import { describe, expect, test } from "vitest";
import { createDailyOrderApi } from "@/services/dailyOrderApi";
import { createDailyOrderStore } from "@/store/dailyOrderStore";
import { priceDailyLine } from "@/lib/dailyOrderValidation";
import { getHostName, summarizeDailyOrder, totalDailyLines } from "@/lib/dailyOrderPresentation";
import type {
  DailyOrderInfo,
  DailyOrderInput,
  DailyLineInput,
  MenuProduct,
} from "@/types/dailyOrder";

const now = new Date("2030-01-01T00:00:00Z");

const input: DailyOrderInput = {
  name: "下午茶",
  storeName: "測試飲料店",
  category: "drink",
  deadline: "2030-01-02T00:00:00Z",
  note: "",
  products: [
    {
      id: "tea",
      name: "紅茶",
      price: 3500,
      optionGroups: [
        {
          id: "sweet",
          name: "甜度",
          selection: "single",
          required: true,
          defaultValueIds: ["none"],
          values: [
            { id: "none", name: "無糖", extraPrice: 0 },
            { id: "half", name: "半糖", extraPrice: 0 },
          ],
        },
        {
          id: "extra",
          name: "加料",
          selection: "multiple",
          required: false,
          defaultValueIds: [],
          values: [
            { id: "pearl", name: "珍珠", extraPrice: 1000 },
            { id: "jelly", name: "椰果", extraPrice: 500 },
          ],
        },
      ],
    },
  ],
};

const updatedInfo: DailyOrderInfo = {
  name: "週五下午茶",
  storeName: "新店家",
  note: "改到會議室領取",
  hostName: "Lexie",
  deadline: "2030-01-03T00:00:00Z",
};

const coffee: MenuProduct = { id: "coffee", name: "咖啡", price: 5000, optionGroups: [] };

const line: DailyLineInput = {
  productId: "tea",
  quantity: 2,
  selections: { sweet: ["none"], extra: ["pearl"] },
  note: "",
};

async function setup() {
  let currentTime = now;
  const api = createDailyOrderApi({ delayMs: 0, now: () => currentTime });
  const order = await api.create(input, "host");
  await api.join(order.id, "guest", "同事");

  return {
    api,
    id: order.id,
    setTime: (date: Date) => {
      currentTime = date;
    },
  };
}
describe("日常訂購金額與業務規則", () => {
  test("私人訂單不混入其他身分的清單，日常訂購不要求團購容量", async () => {
    const { api, id } = await setup();
    const order = await api.saveLine(id, "guest", { ...line, quantity: 100 });
    expect(order.visibility).toBe("private");
    expect(totalDailyLines(order.lines)).toBe(450000);
    expect(await api.list("stranger")).toEqual([]);
    expect(await api.list("guest")).toHaveLength(1);
  });
  test("單價與客製化加價正確，菜單更新不影響既有快照", async () => {
    const { api, id } = await setup();
    const order = await api.saveLine(id, "guest", line);
    expect(totalDailyLines(order.lines)).toBe(9000);
    const changed = structuredClone(input.products[0]);
    changed.price = 9999;
    changed.optionGroups[1].values[0].extraPrice = 8888;
    expect(priceDailyLine(changed, { ...line, quantity: 3 }, order.lines[0]).unitPrice).toBe(4500);
  });
  test.each([0, -1, 1.5, NaN, Infinity])("拒絕無效數量 %s", async (quantity) => {
    const { api, id } = await setup();
    await expect(api.saveLine(id, "guest", { ...line, quantity })).rejects.toThrow();
  });
  test("拒絕負價格、過期時間、重複代碼及無效預設選項", async () => {
    const { api } = await setup();
    await expect(
      api.create({ ...input, products: [{ ...input.products[0], price: -1 }] }, "host"),
    ).rejects.toThrow();
    await expect(api.create({ ...input, deadline: now.toISOString() }, "host")).rejects.toThrow();
    await expect(
      api.create({ ...input, products: [input.products[0], input.products[0]] }, "host"),
    ).rejects.toThrow();
    const invalid = structuredClone(input);
    invalid.products[0].optionGroups[0].defaultValueIds = ["missing"];
    await expect(api.create(invalid, "host")).rejects.toThrow();
  });
  test.each<Record<string, string[]>>([
    { sweet: [] },
    { sweet: ["none", "half"] },
    { sweet: ["missing"] },
    { sweet: ["none"], extra: ["pearl", "pearl"] },
    { sweet: ["none"], unknown: [] },
  ])("拒絕不完整或無效客製化選項 %j", async (selections) => {
    const { api, id } = await setup();
    await expect(api.saveLine(id, "guest", { ...line, selections })).rejects.toThrow();
  });
  test("修改及取消僅限本人，取消後不得再修改", async () => {
    const { api, id } = await setup();
    const order = await api.saveLine(id, "guest", line);
    const lineId = order.lines[0].id;
    await api.join(id, "other", "其他同事");
    await expect(api.saveLine(id, "other", line, lineId)).rejects.toThrow("只能修改自己的");
    await expect(api.cancelLine(id, "host", lineId)).rejects.toThrow("只能修改自己的");
    expect(
      totalDailyLines((await api.saveLine(id, "guest", { ...line, quantity: 3 }, lineId)).lines),
    ).toBe(13500);
    expect(totalDailyLines((await api.cancelLine(id, "guest", lineId)).lines)).toBe(0);
    await expect(api.saveLine(id, "guest", line, lineId)).rejects.toThrow("已取消");
  });
  test("截止當下禁止加入、新增、修改及取消", async () => {
    const { api, id, setTime } = await setup();
    const order = await api.saveLine(id, "guest", line);
    setTime(new Date(input.deadline));
    await expect(api.join(id, "other", "同事")).rejects.toThrow("已截止");
    await expect(api.saveLine(id, "guest", line)).rejects.toThrow("已截止");
    await expect(api.saveLine(id, "guest", line, order.lines[0].id)).rejects.toThrow("已截止");
    await expect(api.cancelLine(id, "guest", order.lines[0].id)).rejects.toThrow("已截止");
    expect(await api.list("host", true)).toHaveLength(1);
  });
  test("發起人權限、截單、取消與付款狀態", async () => {
    const { api, id } = await setup();
    const order = await api.saveLine(id, "guest", line);
    await expect(api.setStatus(id, "guest", "closed")).rejects.toThrow("發起人");
    await expect(api.setPayment(id, "guest", "guest", "paid")).rejects.toThrow("發起人");
    expect((await api.setPayment(id, "host", "guest", "paid")).participants[0].paymentStatus).toBe(
      "paid",
    );
    expect(
      (await api.saveLine(id, "guest", { ...line, quantity: 3 }, order.lines[0].id)).participants[0]
        .paymentStatus,
    ).toBe("unpaid");
    await api.setStatus(id, "host", "closed");
    await expect(api.saveLine(id, "guest", line)).rejects.toThrow();
    await api.setStatus(id, "host", "cancelled");
    await expect(api.join(id, "other", "其他人")).rejects.toThrow();
    await expect(api.setPayment(id, "host", "guest", "paid")).rejects.toThrow("訂單已取消");
  });
  test("選項順序不影響彙整，不同選項與備註不會合併", async () => {
    const { api, id } = await setup();
    await api.saveLine(id, "guest", {
      ...line,
      selections: { sweet: ["none"], extra: ["pearl", "jelly"] },
    });
    await api.saveLine(id, "guest", {
      ...line,
      selections: { extra: ["jelly", "pearl"], sweet: ["none"] },
    });
    await api.saveLine(id, "guest", { ...line, note: "分袋" });
    const order = await api.saveLine(id, "guest", {
      ...line,
      selections: { sweet: ["half"], extra: ["pearl"] },
    });
    const summary = summarizeDailyOrder(order);
    expect(summary).toHaveLength(3);
    expect(summary[0].quantity).toBe(4);
    expect(summary.reduce((sum, row) => sum + row.amount, 0)).toBe(totalDailyLines(order.lines));
  });
  test("再次開單只複製菜單，不帶入人員、明細與付款", async () => {
    const { api, id } = await setup();
    await api.saveLine(id, "guest", line);
    await api.setPayment(id, "host", "guest", "paid");
    await expect(api.reopen(id, "guest", input.deadline)).rejects.toThrow("發起人");
    const next = await api.reopen(id, "host", input.deadline);
    expect(next.id).not.toBe(id);
    expect(next.products).toEqual(input.products);
    expect(next.participants).toEqual([]);
    expect(next.lines).toEqual([]);
  });
  test("建立時填寫的發起人名字會存下來，並優先於參與暱稱", async () => {
    let saved: string | null = null;
    const api = createDailyOrderApi({
      delayMs: 0,
      now: () => now,
      storage: {
        read: () => saved,
        write: (value) => {
          saved = value;
        },
      },
    });
    const { id } = await api.create({ ...input, hostName: " Lexie " }, "host");
    await api.join(id, "host", "小美");

    const order = await api.get(id);
    expect(order.hostName).toBe("Lexie");
    expect(getHostName(order)).toBe("Lexie");
    await expect(api.create({ ...input, hostName: " " }, "host")).rejects.toThrow();
  });
  test("舊訂單沒有發起人名字時，依序改用參與暱稱與「發起人」", async () => {
    const { api, id } = await setup();
    expect(getHostName(await api.get(id))).toBe("發起人");

    await api.join(id, "host", "小美");
    expect(getHostName(await api.get(id))).toBe("小美");
  });
  test("再次開單沿用發起人名字", async () => {
    const { api } = await setup();
    const previous = await api.create({ ...input, hostName: "Lexie" }, "host");
    const next = await api.reopen(previous.id, "host", input.deadline);

    expect(next.hostName).toBe("Lexie");
    expect((await api.get(next.id)).hostName).toBe("Lexie");
  });
  test("發起人可以修改訂單基本資料，不影響菜單與已送出的明細", async () => {
    const { api, id } = await setup();
    const before = await api.saveLine(id, "guest", line);

    await api.updateInfo(id, "host", updatedInfo);
    expect(await api.get(id)).toEqual({ ...before, ...updatedInfo });
  });
  test("非發起人不能修改訂單基本資料", async () => {
    const { api, id } = await setup();

    await expect(api.updateInfo(id, "guest", updatedInfo)).rejects.toThrow(
      "只有發起人可以管理訂單",
    );
    expect((await api.get(id)).name).toBe(input.name);
  });
  test("手動截止或超過截止時間後，不能修改訂單基本資料", async () => {
    const closed = await setup();
    await closed.api.setStatus(closed.id, "host", "closed");
    await expect(closed.api.updateInfo(closed.id, "host", updatedInfo)).rejects.toThrow(
      "訂單已截止，無法編輯",
    );

    const expired = await setup();
    expired.setTime(new Date(input.deadline));
    await expect(expired.api.updateInfo(expired.id, "host", updatedInfo)).rejects.toThrow(
      "訂單已截止，無法編輯",
    );
  });
  test("修改後的截止時間必須晚於目前時間", async () => {
    const { api, id } = await setup();

    for (const deadline of ["2029-12-31T00:00:00Z", now.toISOString()])
      await expect(api.updateInfo(id, "host", { ...updatedInfo, deadline })).rejects.toThrow(
        "截止時間必須晚於目前時間",
      );
    expect((await api.get(id)).deadline).toBe(input.deadline);
  });
  test("已有人點時仍可新增品項，也可修改或刪除沒人點的品項", async () => {
    const { api, id } = await setup();
    const [tea] = input.products;
    const { lines } = await api.saveLine(id, "guest", line);

    await api.updateMenu(id, "host", [tea, coffee]);
    expect((await api.get(id)).products).toEqual([tea, coffee]);

    const changedCoffee = { ...coffee, name: "冰咖啡", price: 5500 };
    await api.updateMenu(id, "host", [tea, changedCoffee]);
    expect((await api.get(id)).products).toEqual([tea, changedCoffee]);

    await api.updateMenu(id, "host", [tea]);
    const order = await api.get(id);
    expect(order.products).toEqual([tea]);
    expect(order.lines).toEqual(lines);
  });
  test("已有人點的品項不能修改或刪除，明細取消後才可以", async () => {
    const { api, id } = await setup();
    const [tea] = input.products;
    const order = await api.saveLine(id, "guest", line);
    const changedOptions = structuredClone(tea);
    changedOptions.optionGroups[1].values[0].extraPrice = 2000;

    for (const products of [
      [{ ...tea, name: "綠茶" }, coffee],
      [{ ...tea, price: 4000 }, coffee],
      [changedOptions, coffee],
      [coffee],
    ])
      await expect(api.updateMenu(id, "host", products)).rejects.toThrow(
        "「紅茶」已有人點，無法修改或刪除",
      );
    expect((await api.get(id)).products).toEqual([tea]);

    await api.cancelLine(id, "guest", order.lines[0].id);
    await api.updateMenu(id, "host", [coffee]);
    expect((await api.get(id)).products).toEqual([coffee]);
  });
  test("非發起人不能修改菜單", async () => {
    const { api, id } = await setup();

    await expect(api.updateMenu(id, "guest", [coffee])).rejects.toThrow("只有發起人可以管理訂單");
  });
  test("手動截止或超過截止時間後，不能修改菜單", async () => {
    const closed = await setup();
    await closed.api.setStatus(closed.id, "host", "closed");
    await expect(closed.api.updateMenu(closed.id, "host", [coffee])).rejects.toThrow(
      "訂單已截止，無法編輯菜單",
    );

    const expired = await setup();
    expired.setTime(new Date(input.deadline));
    await expect(expired.api.updateMenu(expired.id, "host", [coffee])).rejects.toThrow(
      "訂單已截止，無法編輯菜單",
    );
  });
  test("只有發起人可以刪除已結束的訂單，刪除後不再出現在清單", async () => {
    const { api, id } = await setup();
    await expect(api.remove(id, "host")).rejects.toThrow("已結束");
    await api.setStatus(id, "host", "cancelled");
    await expect(api.remove(id, "guest")).rejects.toThrow("發起人");
    await api.remove(id, "host");
    await expect(api.get(id)).rejects.toThrow("找不到訂單");
    expect(await api.list("host", true)).toEqual([]);
  });

  test("Store 刪除歷史訂單後同步移除清單中的資料", async () => {
    const { api, id } = await setup();
    await api.setStatus(id, "host", "closed");
    const store = createDailyOrderStore(api);
    store.getState().setMember("host");
    await store.getState().fetchOrders();
    expect(store.getState().orders).toHaveLength(1);
    expect(await store.getState().removeOrder(id)).toBe(true);
    expect(store.getState().orders).toEqual([]);
  });

  test("失敗不改動資料，並行新增不遺失，回傳快照不污染資料", async () => {
    const { api, id } = await setup();
    api.failNext("saveLine");
    await expect(api.saveLine(id, "guest", line)).rejects.toThrow("模擬 API");
    expect((await api.get(id)).lines).toHaveLength(0);
    await Promise.all([api.saveLine(id, "guest", line), api.saveLine(id, "guest", line)]);
    const snapshot = await api.get(id);
    snapshot.lines.length = 0;
    expect((await api.get(id)).lines).toHaveLength(2);
  });
  test("瀏覽器資料可恢復，儲存失敗不留下半筆訂單", async () => {
    let saved: string | null = null;
    const storage = {
      read: () => saved,
      write: (value: string) => {
        saved = value;
      },
    };
    const api = createDailyOrderApi({ delayMs: 0, now: () => now, storage });
    const order = await api.create(input, "host");
    const restored = createDailyOrderApi({ delayMs: 0, now: () => now, storage });
    expect((await restored.get(order.id)).name).toBe(input.name);
    const failed = createDailyOrderApi({
      delayMs: 0,
      now: () => now,
      storage: {
        read: () => null,
        write: () => {
          throw new Error("儲存空間不足");
        },
      },
    });
    await expect(failed.create(input, "host")).rejects.toThrow("儲存空間不足");
    expect(await failed.list("host")).toEqual([]);
  });
  test("兩個分頁先後建立訂單，不會互相覆蓋", async () => {
    // 兩個 API 實例共用同一份 storage，模擬同一瀏覽器的兩個分頁
    let saved: string | null = null;
    const storage = {
      read: () => saved,
      write: (value: string) => {
        saved = value;
      },
    };
    const tabA = createDailyOrderApi({ delayMs: 0, now: () => now, storage });
    const tabB = createDailyOrderApi({ delayMs: 0, now: () => now, storage });

    // 兩個分頁都先載入過資料（此時都是空的）
    await tabA.list("host");
    await tabB.list("host");

    const orderA = await tabA.create(input, "host");
    const orderB = await tabB.create({ ...input, name: "B 分頁的訂單" }, "host");

    const reloaded = createDailyOrderApi({ delayMs: 0, now: () => now, storage });
    const ids = (await reloaded.list("host")).map((order) => order.id);
    expect(ids).toEqual([orderA.id, orderB.id]);
  });
  test("訂單完成後仍可補登付款，取消的訂單不行", async () => {
    const { api, id, setTime } = await setup();
    await api.saveLine(id, "guest", line);
    await api.setStatus(id, "host", "closed");
    await api.setStatus(id, "host", "completed");
    setTime(new Date(now.getTime() + 1));

    const paid = await api.setPayment(id, "host", "guest", "paid");
    expect(paid.participants[0].paymentStatus).toBe("paid");

    const cancelled = await api.create(input, "host");
    await api.setStatus(cancelled.id, "host", "cancelled");
    await expect(api.setPayment(cancelled.id, "host", "host", "paid")).rejects.toThrow(
      "訂單已取消",
    );
  });
  test("菜單照片最多 3 張，只接受 JPG／PNG／WebP", async () => {
    const photo = "data:image/jpeg;base64,AAAA";
    const { api } = await setup();

    const order = await api.create({ ...input, menuImages: [photo, photo] }, "host");
    expect((await api.get(order.id)).menuImages).toHaveLength(2);

    await expect(
      api.create({ ...input, menuImages: [photo, photo, photo, photo] }, "host"),
    ).rejects.toThrow("菜單照片最多 3 張");
    await expect(
      api.create({ ...input, menuImages: ["data:image/svg+xml;base64,AAAA"] }, "host"),
    ).rejects.toThrow("只接受 JPG、PNG 或 WebP 圖片");
  });
  test("發起人可以修改菜單照片，也可以全部移除", async () => {
    const photo = "data:image/jpeg;base64,AAAA";
    const { api, id } = await setup();

    await api.updateMenuImages(id, "host", [photo, photo]);
    expect((await api.get(id)).menuImages).toEqual([photo, photo]);

    await api.updateMenuImages(id, "host", []);
    expect((await api.get(id)).menuImages).toEqual([]);
  });
  test("非發起人不能修改菜單照片", async () => {
    const { api, id } = await setup();

    await expect(
      api.updateMenuImages(id, "guest", ["data:image/jpeg;base64,AAAA"]),
    ).rejects.toThrow("只有發起人可以管理訂單");
    expect((await api.get(id)).menuImages).toBeUndefined();
  });
  test("已取消的訂單不能修改菜單照片", async () => {
    const { api, id } = await setup();
    await api.setStatus(id, "host", "cancelled");

    await expect(api.updateMenuImages(id, "host", ["data:image/jpeg;base64,AAAA"])).rejects.toThrow(
      "訂單已取消，無法修改照片",
    );
  });
  test("修改菜單照片超過 3 張會被拒絕，並保留原本的照片", async () => {
    const photo = "data:image/jpeg;base64,AAAA";
    const { api, id } = await setup();
    await api.updateMenuImages(id, "host", [photo]);

    await expect(api.updateMenuImages(id, "host", [photo, photo, photo, photo])).rejects.toThrow(
      "菜單照片最多 3 張",
    );
    expect((await api.get(id)).menuImages).toEqual([photo]);
  });
  test("瀏覽器空間不足時顯示看得懂的訊息", async () => {
    const api = createDailyOrderApi({
      delayMs: 0,
      now: () => now,
      storage: {
        read: () => null,
        write: () => {
          throw new DOMException("quota", "QuotaExceededError");
        },
      },
    });
    await expect(api.create(input, "host")).rejects.toThrow("瀏覽器儲存空間不足");
  });
  test("寫入操作回傳值不能污染 API 資料", async () => {
    const { api, id } = await setup();
    const returned = await api.saveLine(id, "guest", line);
    returned.lines[0].unitPrice = 1;
    returned.participants[0].paymentStatus = "paid";
    const stored = await api.get(id);
    expect(stored.lines[0].unitPrice).toBe(4500);
    expect(stored.participants[0].paymentStatus).toBe("unpaid");
  });
  test("切換路由時讀取會等待正在進行的請求", async () => {
    const api = createDailyOrderApi({ delayMs: 0, now: () => now });
    const order = await api.create(input, "daily-host");
    const store = createDailyOrderStore(api);
    const listRequest = store.getState().fetchOrders();
    const detailRequest = store.getState().fetchOrder(order.id);
    await listRequest;
    expect(await detailRequest).toBe(true);
    expect(store.getState().currentOrder?.id).toBe(order.id);
  });
  test("Store 防止重複提交並呈現錯誤", async () => {
    const api = createDailyOrderApi({ delayMs: 0, now: () => now });
    const store = createDailyOrderStore(api);
    const first = store.getState().createOrder(input);
    expect(await store.getState().createOrder(input)).toBeNull();
    expect(await first).toBeTruthy();
    api.failNext("read");
    expect(await store.getState().fetchOrders()).toBe(false);
    expect(store.getState().error).toContain("模擬 API");
    expect(store.getState().isLoading).toBe(false);
  });
  test("確認購物車會一次加入並寫入全部明細，重設付款狀態", async () => {
    const { api, id } = await setup();
    await api.setPayment(id, "host", "guest", "paid");
    const order = await api.submitCart(id, "guest", "新暱稱", [
      line,
      { ...line, selections: { sweet: ["half"] }, quantity: 1 },
    ]);
    expect(order.lines).toHaveLength(2);
    expect(totalDailyLines(order.lines)).toBe(12500);
    expect(order.participants).toEqual([
      { id: "guest", nickname: "新暱稱", paymentStatus: "unpaid" },
    ]);
    expect((await api.submitCart(id, "other", "第二位", [line])).participants).toHaveLength(2);
  });
  test("購物車任一品項無效、空白或已截止時整批不寫入", async () => {
    const { api, id, setTime } = await setup();
    await expect(
      api.submitCart(id, "other", "同事", [line, { ...line, productId: "missing" }]),
    ).rejects.toThrow("不存在");
    await expect(api.submitCart(id, "other", "同事", [])).rejects.toThrow("請先選擇商品");
    await expect(api.submitCart(id, "other", " ", [line])).rejects.toThrow();
    const order = await api.get(id);
    expect(order.lines).toEqual([]);
    expect(order.participants).toHaveLength(1);
    setTime(new Date(input.deadline));
    await expect(api.submitCart(id, "guest", "同事", [line])).rejects.toThrow("已截止");
  });
  test("品項統計分開呈現商品與客製化，備註內的冒號不被截斷", async () => {
    const { api, id } = await setup();
    const order = await api.saveLine(id, "guest", { ...line, note: "送達：10 樓" });
    expect(summarizeDailyOrder(order)[0]).toMatchObject({
      productName: "紅茶",
      options: "珍珠・無糖・備註：送達：10 樓",
      quantity: 2,
    });
  });
});
