import { describe, expect, it } from "vitest";
import { getImageFileError, MAX_GROUP_IMAGES, MAX_IMAGE_BYTES } from "@/lib/groupImages";
import { createGroupSchema } from "@/lib/validation";
import { createMockData } from "@/mocks/groups";

const now = new Date("2030-01-01T00:00:00.000Z");

// 最小的合法 PNG data URL（1×1 透明像素）
const pngDataUrl =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

describe("團購商品照片：選檔時的檢查", () => {
  it("接受 JPG、PNG、WebP", () => {
    expect(getImageFileError({ type: "image/jpeg", size: 1000 })).toBeNull();
    expect(getImageFileError({ type: "image/png", size: 1000 })).toBeNull();
    expect(getImageFileError({ type: "image/webp", size: 1000 })).toBeNull();
  });

  it("拒絕 SVG 與非圖片檔，避免夾帶程式碼", () => {
    expect(getImageFileError({ type: "image/svg+xml", size: 1000 })).toContain("只接受");
    expect(getImageFileError({ type: "text/html", size: 1000 })).toContain("只接受");
  });

  it("拒絕超過大小上限的檔案，剛好等於上限仍可接受", () => {
    expect(getImageFileError({ type: "image/png", size: MAX_IMAGE_BYTES })).toBeNull();
    expect(getImageFileError({ type: "image/png", size: MAX_IMAGE_BYTES + 1 })).toContain("2 MB");
  });
});

describe("團購商品照片：API 收到資料時的驗證", () => {
  const group = createMockData(now).groups[0];

  it("沒有照片的既有團購仍然合法", () => {
    expect(createGroupSchema.safeParse(group).success).toBe(true);
  });

  it(`接受最多 ${MAX_GROUP_IMAGES} 張圖片`, () => {
    const images = Array.from({ length: MAX_GROUP_IMAGES }, () => pngDataUrl);
    expect(createGroupSchema.safeParse({ ...group, images }).success).toBe(true);
  });

  it(`拒絕超過 ${MAX_GROUP_IMAGES} 張圖片`, () => {
    const images = Array.from({ length: MAX_GROUP_IMAGES + 1 }, () => pngDataUrl);
    const result = createGroupSchema.safeParse({ ...group, images });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toContain("最多");
  });

  it("拒絕 SVG、外部網址與夾帶 script 的字串（XSS 防護）", () => {
    const badImages = [
      "data:image/svg+xml;base64,PHN2Zz48c2NyaXB0PmFsZXJ0KDEpPC9zY3JpcHQ+PC9zdmc+",
      "https://example.com/a.png",
      "javascript:alert(1)",
      'data:image/png;base64,AAAA"><script>alert(1)</script>',
    ];
    for (const image of badImages) {
      expect(createGroupSchema.safeParse({ ...group, images: [image] }).success).toBe(false);
    }
  });
});
