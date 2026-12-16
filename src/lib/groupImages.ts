/**
 * 照片規則（團購商品照片、日常訂單菜單照片）：數量上限、允許的格式與檔案大小，
 * 以及把檔案讀成可存放的字串。
 */

export const MAX_GROUP_IMAGES = 5;

/** 日常訂單存在 localStorage（約 5 MB），所以菜單照片張數較少，且會先壓縮。 */
export const MAX_MENU_IMAGES = 3;

/** 菜單照片會先壓縮，所以原檔可以較大（手機照片常有 3～8 MB）。 */
export const MAX_MENU_SOURCE_BYTES = 15 * 1024 * 1024;

/** 菜單照片壓縮後的最長邊（px），手機看菜單已足夠清楚。 */
const MENU_IMAGE_MAX_SIDE = 1280;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

// 不接受 SVG：SVG 可以夾帶程式碼，是常見的 XSS 攻擊途徑
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** 檢查使用者選的檔案；null 代表可以使用。 */
export function getImageFileError(
  file: { type: string; size: number },
  maxBytes = MAX_IMAGE_BYTES,
): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return "只接受 JPG、PNG 或 WebP 圖片";
  if (file.size > maxBytes) return `每張圖片不可超過 ${maxBytes / 1024 / 1024} MB`;

  return null;
}

/**
 * 把圖片檔讀成 data URL，直接存在模擬資料裡。
 * 正式版應上傳到檔案儲存服務，資料庫只存網址。
 */
export function readImageAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("圖片讀取失敗，請重新選擇"));

    reader.readAsDataURL(file);
  });
}

/**
 * 把菜單照片縮小並轉成 JPEG，通常可從數 MB 降到 200 KB 左右，
 * 避免塞滿 localStorage。瀏覽器不支援時退回原圖。
 */
export async function compressImage(file: Blob): Promise<string> {
  if (typeof createImageBitmap !== "function") return readImageAsDataUrl(file);

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MENU_IMAGE_MAX_SIDE / Math.max(bitmap.width, bitmap.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext("2d");
  if (!context) return readImageAsDataUrl(file);

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return canvas.toDataURL("image/jpeg", 0.8);
}
