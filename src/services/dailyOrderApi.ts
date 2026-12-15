import { parseInput } from "@/lib/validation";
import { isDeadlineReached } from "@/lib/orderValidation";
import { assertDailyHost, assertDailyOpen, dailyDatabaseSchema, dailyLineInputSchema, dailyOrderInputSchema, nicknameSchema, priceDailyLine } from "@/lib/dailyOrderValidation";
import { totalDailyLines } from "@/lib/dailyOrderPresentation";
import type { DailyLineInput, DailyOrder, DailyOrderInput } from "@/types/dailyOrder";
import { createMockRequest } from "./mockRequest";

type Operation = "read" | "create" | "join" | "saveLine" | "submitCart" | "cancelLine" | "close" | "payment" | "reopen";
interface Options {
  delayMs?: number; now?: () => Date;
  storage?: { read: () => string | null; write: (value: string) => void };
}
/** 僅模擬同一瀏覽器的資料與身分；傳入的 actorId 不具正式認證能力。 */
export function createDailyOrderApi({ delayMs = 200, now = () => new Date(), storage }: Options = {}) {
  let database: DailyOrder[] = [];
  let isLoaded = false;
  const requests = createMockRequest<Operation>(delayMs);
  async function prepare(operation: Operation) {
    await requests.request(operation);
    if (!isLoaded) {
      const saved = storage?.read();
      database = saved ? parseInput(dailyDatabaseSchema, JSON.parse(saved)) : [];
      isLoaded = true;
    }
  }
  const snapshot = () => structuredClone(database);
  function commit(order: DailyOrder) {
    totalDailyLines(order.lines);
    const next = database.some(item => item.id === order.id)
      ? database.map(item => item.id === order.id ? order : item) : [...database, order];
    storage?.write(JSON.stringify(next));
    database = structuredClone(next);
    return snapshot();
  }
  function getOrder(id: string) {
    const order = database.find(item => item.id === id);
    if (!order) throw new Error("找不到訂單，請確認代碼。模擬資料僅存在原瀏覽器。");
    return structuredClone(order);
  }
  function validateNew(input: DailyOrderInput) {
    const valid = parseInput(dailyOrderInputSchema, input);
    if (isDeadlineReached(valid.deadline, now())) throw new Error("截止時間必須晚於目前時間");
    return valid;
  }
  function requireActor(actorId: string) {
    if (!actorId.trim()) throw new Error("請先選擇模擬身分");
  }
  function getOwnLine(order: DailyOrder, lineId: string, actorId: string) {
    const line = order.lines.find(line => line.id === lineId);
    if (!line || line.memberId !== actorId) throw new Error("只能修改自己的訂購明細");
    if (line.status === "cancelled") throw new Error("明細已取消");
    return line;
  }
  return {
    failNext: requests.failNext,
    async list(actorId: string, historyOnly = false) {
      await prepare("read");
      return snapshot().filter(order => (order.hostId === actorId || order.participants.some(member => member.id === actorId)) &&
        (!historyOnly || order.status !== "open" || isDeadlineReached(order.deadline, now())));
    },
    async get(id: string) { await prepare("read"); return getOrder(id); },
    async create(input: DailyOrderInput, actorId: string) {
      const valid = parseInput(dailyOrderInputSchema, input);
      await prepare("create");
      requireActor(actorId);
      validateNew(valid);
      const order: DailyOrder = { ...valid, id: crypto.randomUUID(), mode: "daily", visibility: "private", hostId: actorId, status: "open", participants: [], lines: [] };
      commit(order);
      return structuredClone(order);
    },
    async join(id: string, actorId: string, nickname: string) {
      const validName = parseInput(nicknameSchema, nickname);
      await prepare("join");
      requireActor(actorId);
      const order = getOrder(id);
      assertDailyOpen(order, now());
      const member = order.participants.find(member => member.id === actorId);
      if (member) member.nickname = validName;
      else order.participants.push({ id: actorId, nickname: validName, paymentStatus: "unpaid" });
      commit(order);
      return order;
    },
    async saveLine(id: string, actorId: string, input: DailyLineInput, lineId?: string) {
      const valid = parseInput(dailyLineInputSchema, input);
      await prepare("saveLine");
      const order = getOrder(id);
      assertDailyOpen(order, now());
      const member = order.participants.find(member => member.id === actorId);
      if (!member) throw new Error("請先填寫暱稱加入訂單");
      const previous = lineId ? getOwnLine(order, lineId, actorId) : undefined;
      if (previous && previous.productId !== valid.productId) throw new Error("修改明細不可更換品項，請取消後新增");
      const product = order.products.find(product => product.id === valid.productId);
      if (!product) throw new Error("菜單品項不存在");
      const line = { ...valid, ...priceDailyLine(product, valid, previous), id: previous?.id ?? crypto.randomUUID(), memberId: actorId, status: "active" as const };
      order.lines = previous ? order.lines.map(item => item.id === previous.id ? line : item) : [...order.lines, line];
      member.paymentStatus = "unpaid";
      commit(order);
      return order;
    },
    /** 確認購物車：加入訂單與寫入全部明細一次完成，任一品項無效就整批不寫入。 */
    async submitCart(id: string, actorId: string, nickname: string, inputs: DailyLineInput[]) {
      const validName = parseInput(nicknameSchema, nickname);
      const validLines = inputs.map(input => parseInput(dailyLineInputSchema, input));
      if (validLines.length === 0) throw new Error("請先選擇商品");
      await prepare("submitCart");
      requireActor(actorId);
      const order = getOrder(id);
      assertDailyOpen(order, now());
      const lines = validLines.map(valid => {
        const product = order.products.find(product => product.id === valid.productId);
        if (!product) throw new Error("菜單品項不存在");
        return { ...valid, ...priceDailyLine(product, valid), id: crypto.randomUUID(), memberId: actorId, status: "active" as const };
      });
      const isJoined = order.participants.some(member => member.id === actorId);
      const participant = { id: actorId, nickname: validName, paymentStatus: "unpaid" as const };
      order.participants = isJoined
        ? order.participants.map(member => member.id === actorId ? participant : member) : [...order.participants, participant];
      order.lines = [...order.lines, ...lines];
      commit(order);
      return order;
    },
    async cancelLine(id: string, actorId: string, lineId: string) {
      await prepare("cancelLine");
      const order = getOrder(id);
      assertDailyOpen(order, now());
      getOwnLine(order, lineId, actorId).status = "cancelled";
      const member = order.participants.find(member => member.id === actorId);
      if (member) member.paymentStatus = "unpaid";
      commit(order);
      return order;
    },
    async setStatus(id: string, actorId: string, status: "closed" | "completed" | "cancelled") {
      await prepare("close");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (order.status === "completed" || order.status === "cancelled") throw new Error("訂單已結束");
      if (status === "completed" && order.status === "open" && !isDeadlineReached(order.deadline, now())) throw new Error("請先截止訂購");
      order.status = status;
      commit(order);
      return order;
    },
    async setPayment(id: string, actorId: string, memberId: string, status: "paid" | "unpaid") {
      await prepare("payment");
      const order = getOrder(id);
      assertDailyHost(order, actorId);
      if (status !== "paid" && status !== "unpaid") throw new Error("付款狀態無效");
      if (order.status === "cancelled" || order.status === "completed") throw new Error("訂單已結束，無法變更付款");
      const member = order.participants.find(member => member.id === memberId);
      if (!member) throw new Error("參與者不存在");
      member.paymentStatus = status;
      commit(order);
      return order;
    },
    async reopen(id: string, actorId: string, deadline: string) {
      await prepare("reopen");
      const previous = getOrder(id);
      assertDailyHost(previous, actorId);
      const input = validateNew({ ...previous, deadline });
      const order: DailyOrder = { ...input, id: crypto.randomUUID(), mode: "daily", visibility: "private", hostId: actorId, status: "open", participants: [], lines: [] };
      commit(order);
      return order;
    },
  };
}
export type DailyOrderApi = ReturnType<typeof createDailyOrderApi>;
export const dailyOrderApi = createDailyOrderApi({ storage: {
  read: () => typeof window === "undefined" ? null : window.localStorage.getItem("groupcart-daily-v1"),
  write: value => window.localStorage.setItem("groupcart-daily-v1", value),
} });
