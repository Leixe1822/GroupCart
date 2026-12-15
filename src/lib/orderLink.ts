/** 接受訂單代碼或完整分享連結；無法辨識時回傳 null，避免導向任意路徑。 */
export function parseOrderCode(input: string): string | null {
  const value = input.trim();
  const match = value.match(/(?:^|\/)orders\/([^/?#]+)(?:\/manage)?\/?(?:[?#].*)?$/);
  const id = match?.[1] ?? value;

  return /^[a-zA-Z0-9-]+$/.test(id) ? id : null;
}
