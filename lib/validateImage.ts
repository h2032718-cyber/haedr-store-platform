export const MAX_IMAGE_MB = 2;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

export function validateImageFile(file: File | null | undefined): string | null {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "نوع الملف غير مدعوم — المسموح: JPG, PNG, WEBP, GIF";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `حجم الصورة يتجاوز ${MAX_IMAGE_MB}MB — اختر صورة أصغر`;
  }
  return null;
}
