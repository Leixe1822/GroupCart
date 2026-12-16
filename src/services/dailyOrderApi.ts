/**
 * 日常訂單的模擬 API：資料存在瀏覽器 localStorage，提供建立、點餐、截單、收款與再次開單。
 */

import { parseInput } from "@/lib/validation";
import { isDeadlineReached } from "@/lib/orderValidation";
import {
  assertDailyHost,
  assertDailyOpen,
  assertOrderedProductsUnchanged,
  dailyDatabaseSchema,
  dailyLineInputSchema,
  dailyOrderInfoSchema,
  dailyOrderInputSchema,
  nicknameSchema,
  priceDailyLine,
} from "@/lib/dailyOrderValidation";
import { totalDailyLines } from "@/lib/dailyOrderPresentation";
import type {
  DailyLineInput,
  DailyOrder,
  DailyOrderInfo,
  DailyOrderInput,
  MenuProduct,
} from "@/types/dailyOrder";
import { createMockRequest } from "./mockRequest";

type Operation =
  | "read"
  | "create"
  | "join"
  | "saveLine"
  | "submitCart"
  | "cancelLine"
  | "close"
  | "payment"
  | "menuImages"
  | "info"
  | "menu"
  | "reopen"
  | "remove";

interface Options {
  delayMs?: number;
  now?: () => Date;
  storage?: { read: () => string | null; write: (value: string) => void };
}
/** 僅模擬同一瀏覽器的資料與身分；傳入的 actorId 不具正式認證能力。 */
export function createDailyOrderApi({
  delayMs = 200,
  now = () => new Date(),
  storage,
}: Options = {}) {
  let database: DailyOrder[] = [];
  const requests = createMockRequest<Operation>(delayMs);

  /**
   * 每次請求前：先模擬延遲，再從 localStorage 讀出「最新」資料。
   * 不能只在第一次讀取：同時開兩個分頁時，另一個分頁可能已經寫入新訂單，
   * 用舊資料存檔會把對方的訂單覆蓋掉。沒有 storage（測試）時只用記憶體。
   */
  async function prepare(operation: Operation) {
    await requests.request(operation);
    if (!storage) return;

    const saved = storage.read();
    database = saved ? parseInput(dailyDatabaseSchema, JSON.parse(saved)) : [];
  }

  /** 寫入 localStorage；空間不足（多半是照片太多）時改成看得懂的訊息。 */
  function writeStorage(next: DailyOrder[]) {
    try {
      storage?.write(JSON.stringify(next));
    } catch (error) {
      if (error instanceof DOMException && error.name === "QuotaExceededError")
        throw new Error("瀏覽器儲存空間不足，請減少菜單照片或刪除舊訂單");
      throw error;
    }
  }

  // 回傳複本，避免外部修改到內部資料
  const snapshot = () => structuredClone(database);

  /** 寫入一筆訂單：存回 localStorage，並回傳最新資料的複本。 */
  function commit(order: DailyOrder) {
    // 先加總一次金額：若金額超出安全範圍會在這裡丟出錯誤，避免寫入錯誤資料
    totalDailyLines(order.lines);
    const next = database.some((item) => item.id === order.id)
      ? database.map((item) => (item.id === order.id ? order : item))
      : [...database, order];
    writeStorage(next);
    database = structuredClone(next);

    return snapshot();
  }

  /** 取得訂單複本；找不到就丟出錯誤。 */
  function getOrder(id: string) {
    const order = database.find((item) => item.id === id);
    if (!order) throw new Error("找不到訂單，請確認代碼。模擬資料僅存在原瀏覽器。");

    return structuredClone(order);
  }

  /** 驗證新訂單的格式，並確認截止時間晚於現在。 */
  function validateNew(input: DailyOrderInput) {
    const valid = parseInput(dailyOrderInputSchema, input);
    if (isDeadlineReached(valid.deadline, now())) throw new Error("截止時間必須晚於目前時間");

    return valid;
  }

  /** 必須先選擇模擬身分才能操作。 */
  function requireActor(actorId: string) {
    if (!actorId.trim()) throw new Error("請先選擇模擬身分");
  }

  /** 取得自己的明細；不是自己的或已取消的都不能修改。 */
  function getOwnLine(order: DailyOrder, lineId: string, actorId: string) {
    const line = order.lines.find((line) => line.id === lineId);
    if (!line || line.memberId !== actorId) throw new Error("只能修改自己的訂購明細");
    if (line.status === "cancelled") throw new Error("明細已取消");

    return line;
  }

  return {
    failNext: requests.failNext,
    /** 列出目前身分發起或參與的訂單；historyOnly 時只列已結束的。 */
    async list(actorId: string, historyOnly = false) {
      await prepare("read");

      return snapshot().filter((order) => {
        const isHost = order.hostId === actorId;
        const isParticipant = order.participants.some((member) => member.id === actorId);
        const isEnded = order.status !== "open" || isDeadlineReached(order.deadline, now());

        return (isHost || isParticipant) && (!historyOnly || isEnded);
      });
    },
    async get(id: string) {
      await prepare("read");

      return getOrder(id);
    },
    /** 建立新訂單，建立者就是發起人。 */
    async create(input: DailyOrderInput, actorId: string) {
      const valid = parseInput(dailyOrderInputSchema, input);
      await prepare("create");
      requireActor(actorId);
      validateNew(valid);
      const order: DailyOrder = {
        ...valid,
        id: crypto.randomUUID(),
        mode: "daily",
        visibility: "private",
        hostId: actorId,
        status: "open",
        participants: [],
        lines: [],
      };
      commit(order);

      return structuredClone(order);
    },
    /** 加入訂單（或更新暱稱）。 */
    async join(id: string, actorId: string, nickname: string) {
      const validName = parseInput(nicknameSchema, nickname);
      await prepare("join");
      requireActor(actorId);
      const order = getOrder(id);
      assertDailyOpen(order, now());
      const member = order.participants.find((member) => member.id === actorId);
      if (member) member.nickname = validName;
      else order.participants.push({ id: actorId, nickname: validName, paymentStatus: "unpaid" });
      commit(order);

      return order;
    },
    /** 新增或修改一筆明細；修改時不能換品項，並沿用原本的價格。 */
    async saveLine(id: string, actorId: string, input: DailyLineInput, lineId?: string) {
      const valid = parseInput(dailyLineInputSchema, input);
      await prepare("saveLine");
      const order = getOrder(id);
      assertDailyOpen(order, now());
      const member = order.participants.find((member) => member.id === actorId);
      if (!member) throw new Error("請先填寫暱稱加入訂單");
      const previous = lineId ? getOwnLine(order, lineId, actorId) : undefined;
      if (previous && previous.productId !== valid.productId)
        throw new Error("修改明細不可更換品項，請取消後新增");
      const product = order.products.find((product) => product.id === valid.productId);
      if (!product) throw new Error("菜單品項不存在");
      const line = {
        ...valid,
        ...priceDailyLine(product, valid, previous),
        id: previous?.id ?? crypto.randomUUID(),
        memberId: actorId,
        status: "active" as const,
      };
      order.lines = previous
        ? order.lines.map((item) => (item.id === previous.id ? line : item))
        : [...order.lines, line];

      // 明細有變動，付款狀態改回未付款，讓發起人重新確認
      member.paymentStatus = "unpaid";
      commit(order);

      return order;
    },
    /** 確認購物車：加入訂單與寫入全部明細一次完成，任一品項無效就整批不寫入。 */
    async submitCart(id: string, actorId: string, nickname: string, inputs: DailyLineInput[]) {
      const validName = parseInput(nicknameSchema, nickname);
      const validLines = inputs.map((input) => parseInput(dailyLineInputSchema, input));
      if (validLines.length === 0) throw new Error("請先選擇商品");
      await prepare("submitCart");
      requireActor(actorId);
      const order = getOrder(id);
      assertDailyOpen(order, now());
      const lines = validLines.map((valid) => {
        const product = order.products.find((product) => product.id === valid.productId);
        if (!product) throw new Error("菜單品項不存在");

        return {
          ...valid,
          ...priceDailyLine(product, valid),
          id: crypto.randomUUID(),
          memberId: actorId,
          status: "active" as const,
        };
      });
      const isJoined = order.participants.some((member) => member.id === actorId);
      const participant = { id: actorId, nickname: validName, paymentStatus: "unpaid" as const };
      order.participants = isJoined
        ? order.participants.map((member) => (member.id === actorId ? participant : member))
        : [...order.participants, participant];
      order.lines = [...order.lines, ...lines];
      commit(order);

      return order;
    },
    /** 取消自己的一筆明細。 */
    async cancelLine(id: string, actorId: string, lineId: string) {
      await prepare("cancelLine");
      const order = getOrder(id);
      assertDailyOpen(order, now());
      getOwnLine(order, lineId, actorId).status = "cancelled";
      const member = order.participants.find((member) => member.id === actorId);
      if (member) member.paymentStatus = "unpaid";
      commit(order);

      return order;
    },
    /** 發起人變更訂單狀態：截止、完成或取消。 */
    async setStatus(id: string, actorId: string, status: "closed" | "completed" | "cancelled") {
      await prepare("close");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (order.status === "completed" || order.status === "cancelled")
        throw new Error("訂單已結束");
      if (
        status === "completed" &&
        order.status === "open" &&
        !isDeadlineReached(order.deadline, now())
      )
        throw new Error("請先截止訂購");
      order.status = status;
      commit(order);

      return order;
    },
    /** 發起人標記某位參與者已付款或未付款。 */
    async setPayment(id: string, actorId: string, memberId: string, status: "paid" | "unpaid") {
      await prepare("payment");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (status !== "paid" && status !== "unpaid") throw new Error("付款狀態無效");
      // 「訂購完成」不等於「收款結清」：完成後仍可補登付款，只有取消的訂單不能改
      if (order.status === "cancelled") throw new Error("訂單已取消，無法變更付款");
      const member = order.participants.find((member) => member.id === memberId);
      if (!member) throw new Error("參與者不存在");
      member.paymentStatus = status;
      commit(order);

      return order;
    },
    /** 發起人更新菜單照片；整批取代原本的照片，截止或完成後仍可修改。 */
    async updateMenuImages(id: string, actorId: string, images: string[]) {
      const validImages = parseInput(dailyOrderInputSchema.shape.menuImages, images);
      await prepare("menuImages");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (order.status === "cancelled") throw new Error("訂單已取消，無法修改照片");
      order.menuImages = validImages;
      commit(order);

      return order;
    },
    /** 發起人修改訂單基本資料；只有訂購中且未截止時可以修改，菜單品項不在此範圍。 */
    async updateInfo(id: string, actorId: string, info: DailyOrderInfo) {
      const validInfo = parseInput(dailyOrderInfoSchema, info);
      await prepare("info");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (order.status !== "open" || isDeadlineReached(order.deadline, now()))
        throw new Error("訂單已截止，無法編輯");
      if (isDeadlineReached(validInfo.deadline, now())) throw new Error("截止時間必須晚於目前時間");
      const updatedOrder: DailyOrder = { ...order, ...validInfo };
      commit(updatedOrder);

      return updatedOrder;
    },
    /** 發起人在訂單進行中更新菜單；已有人點的品項必須保持不變。 */
    async updateMenu(id: string, actorId: string, products: MenuProduct[]) {
      const validProducts = parseInput(dailyOrderInputSchema.shape.products, products);
      await prepare("menu");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (order.status !== "open" || isDeadlineReached(order.deadline, now()))
        throw new Error("訂單已截止，無法編輯菜單");
      assertOrderedProductsUnchanged(order, validProducts);
      order.products = validProducts;
      commit(order);

      return order;
    },
    /** 再次開單：沿用舊訂單的店家與菜單，但參與者與付款紀錄都不複製。 */
    async reopen(id: string, actorId: string, deadline: string) {
      await prepare("reopen");
      const previous = getOrder(id);
      assertDailyHost(previous, actorId);
      const input = validateNew({ ...previous, deadline });
      const order: DailyOrder = {
        ...input,
        id: crypto.randomUUID(),
        mode: "daily",
        visibility: "private",
        hostId: actorId,
        status: "open",
        participants: [],
        lines: [],
      };
      commit(order);

      return order;
    },
    /** 發起人刪除已結束的訂單（已截止、已完成或已取消）；進行中的訂單不能刪除。 */
    async remove(id: string, actorId: string) {
      await prepare("remove");
      const order = getOrder(id);
      assertDailyHost(order, actorId);

      const isEnded = order.status !== "open" || isDeadlineReached(order.deadline, now());
      if (!isEnded) throw new Error("只能刪除已結束的訂單，請先截止或取消");

      const next = database.filter((item) => item.id !== id);
      writeStorage(next);
      database = next;
    },
  };
}

export type DailyOrderApi = ReturnType<typeof createDailyOrderApi>;

// 正式使用的實例：資料存在瀏覽器的 localStorage
export const dailyOrderApi = createDailyOrderApi({
  storage: {
    read: () =>
      typeof window === "undefined" ? null : window.localStorage.getItem("groupcart-daily-v1"),
    write: (value) => window.localStorage.setItem("groupcart-daily-v1", value),
  },
});
