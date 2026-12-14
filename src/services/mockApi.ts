import { isDeadlineReached, validateOrderBusiness } from "@/lib/orderValidation";
import { createMockData } from "@/mocks/groups";
import { createGroupSchema, createOrderSchema, groupSnapshotSchema, parseInput, updateOrderSchema } from "@/lib/validation";
import type { CreateGroupInput, CreateOrderInput, GroupSnapshot, Order, UpdateOrderInput } from "@/types/group";

export type MockOperation = "getGroups" | "getGroupById" | "createGroup" | "createOrder" | "updateOrder" | "cancelOrder";
const DEFAULT_REQUEST_DELAY_MS = 200;
interface MockApiOptions {
  delayMs?: number;
  now?: () => Date;
  initialData?: GroupSnapshot;
}

/** 每個實例擁有獨立資料與失敗控制，測試不必依賴共用全域狀態。 */
export function createMockApi({ delayMs = DEFAULT_REQUEST_DELAY_MS, now = () => new Date(), initialData }: MockApiOptions = {}) {
  let database = parseInput(groupSnapshotSchema, initialData ?? createMockData(now()));
  let idSequence = 0;
  const pendingFailures = new Map<MockOperation, number>();
  const getSnapshot = (): GroupSnapshot => structuredClone(database);
  const generateId = (prefix: "group" | "order"): string => {
    let id: string;
    do {
      id = `${prefix}-mock-${++idSequence}`;
    } while (database.groups.some((group) => group.id === id) || database.orders.some((order) => order.id === id));
    return id;
  };
  // 在送出時消耗失敗設定，避免同時請求因完成順序不同而改變失敗對象。
  async function simulateRequest(operation: MockOperation): Promise<void> {
    const failureCount = pendingFailures.get(operation) ?? 0;
    if (failureCount > 0) {
      pendingFailures.set(operation, failureCount - 1);
    }
    await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
    if (failureCount > 0) {
      throw new Error("模擬 API 請求失敗，請稍後再試");
    }
  }
  function assertMemberExists(memberId: string): void {
    if (!database.members.some((member) => member.id === memberId)) {
      throw new Error("團員不存在");
    }
  }
  function getEditableOrder(orderId: string): Order {
    const order = database.orders.find((item) => item.id === orderId);
    if (!order) {
      throw new Error("訂單不存在");
    }
    if (order.status !== "pending") {
      throw new Error("僅待確認的訂單可以修改或取消");
    }
    return order;
  }
  return {
    failNext(operation: MockOperation) {
      pendingFailures.set(operation, (pendingFailures.get(operation) ?? 0) + 1);
    },
    async getGroups(): Promise<GroupSnapshot> {
      await simulateRequest("getGroups");
      return getSnapshot();
    },
    async getGroupById(groupId: string) {
      await simulateRequest("getGroupById");
      const group = database.groups.find((item) => item.id === groupId);
      if (!group) {
        throw new Error("團購不存在");
      }
      const orders = database.orders.filter((order) => order.groupId === groupId);
      const memberIds = new Set([group.hostId, ...orders.map((order) => order.memberId)]);
      return structuredClone({
        group,
        orders,
        members: database.members.filter((member) => memberIds.has(member.id))
      });
    },
    async createGroup(input: CreateGroupInput): Promise<GroupSnapshot> {
      const validatedInput = parseInput(createGroupSchema, input);
      await simulateRequest("createGroup");
      assertMemberExists(validatedInput.hostId);
      if (isDeadlineReached(validatedInput.deadline, now())) {
        throw new Error("新團購的截止時間必須晚於目前時間");
      }
      database = {
        ...database,
        groups: [
          ...database.groups, {
            ...validatedInput,
            id: generateId("group"),
            status: "open"
          }
        ]
      };
      return getSnapshot();
    },
    async createOrder(input: CreateOrderInput): Promise<GroupSnapshot> {
      const validatedInput = parseInput(createOrderSchema, input);
      await simulateRequest("createOrder");
      assertMemberExists(validatedInput.memberId);
      const group = database.groups.find((item) => item.id === validatedInput.groupId);
      // 延遲後才讀取最新容量，驗證與寫入之間不再等待，避免同時認購超賣。
      validateOrderBusiness(group, database.orders, validatedInput, now());
      database = {
        ...database,
        orders: [
          ...database.orders, {
            ...validatedInput,
            id: generateId("order"),
            status: "pending"
          }
        ]
      };
      return getSnapshot();
    },
    async updateOrder(orderId: string, input: UpdateOrderInput): Promise<GroupSnapshot> {
      const validatedInput = parseInput(updateOrderSchema, input);
      await simulateRequest("updateOrder");
      const existingOrder = getEditableOrder(orderId);
      const group = database.groups.find((item) => item.id === existingOrder.groupId);
      validateOrderBusiness(group, database.orders, validatedInput, now(), existingOrder.id);
      database = {
        ...database,
        orders: database.orders.map((order) => order.id === orderId ? {
          ...order,
          ...validatedInput
        } : order)
      };
      return getSnapshot();
    },
    async cancelOrder(orderId: string): Promise<GroupSnapshot> {
      await simulateRequest("cancelOrder");
      const existingOrder = getEditableOrder(orderId);
      const group = database.groups.find((item) => item.id === existingOrder.groupId);
      validateOrderBusiness(group, database.orders, existingOrder, now(), existingOrder.id);
      database = {
        ...database,
        orders: database.orders.map((order) => order.id === orderId ? {
          ...order,
          status: "cancelled"
        } : order)
      };
      return getSnapshot();
    }
  };
}

export type MockApi = ReturnType<typeof createMockApi>;

export const mockApi = createMockApi();
