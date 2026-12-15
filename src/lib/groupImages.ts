/**
 * 團購商品照片的規則：數量上限、允許的格式與檔案大小，以及把檔案讀成可存放的字串。
 */

export const MAX_GROUP_IMAGES = 5;

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

// 不接受 SVG：SVG 可以夾帶程式碼，是常見的 XSS 攻擊途徑
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** 檢查使用者選的檔案；null 代表可以使用。 */
export function getImageFileError(file: { type: string; size: number }): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return "只接受 JPG、PNG 或 WebP 圖片";
  if (file.size > MAX_IMAGE_BYTES) return "每張圖片不可超過 2 MB";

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
