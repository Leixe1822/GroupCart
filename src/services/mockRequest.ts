/** 共用延遲與可重現失敗機制，供兩種訂購情境使用。 */
export function createMockRequest<Operation extends string>(delayMs = 200) {
  const failures = new Map<Operation, number>();

  return {
    failNext(operation: Operation) {
      failures.set(operation, (failures.get(operation) ?? 0) + 1);
    },
    async request(operation: Operation) {
      const count = failures.get(operation) ?? 0;
      if (count > 0) failures.set(operation, count - 1);
      await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
      if (count > 0) throw new Error("模擬 API 請求失敗，請稍後再試");
    },
  };
}
