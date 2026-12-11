export const PHOTO_BUCKET = 'residence-photos';
export const MAX_PHOTOS = 20;
export const MAX_SOURCE_BYTES = 10 * 1024 * 1024;
export function photoSelectionError(files: readonly Pick<File, 'size' | 'type'>[], existing: number): string | null {
  if (!files.length) return 'Choose at least one photo.';
  if (existing + files.length > MAX_PHOTOS) return 'A residence can have at most 20 photos.';
  if (files.some(f => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type))) return 'Choose JPEG, PNG or WebP photos only.';
  if (files.some(f => f.size <= 0 || f.size > MAX_SOURCE_BYTES)) return 'Each original photo must be between 1 byte and 10 MB.';
  return null;
}
export function storedPhotoPath(value: string): string | null {
  return /^residence-photos\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/.test(value) ? value.slice(PHOTO_BUCKET.length + 1) : null;
}
/** Decode and re-encode pixels: strips original metadata and limits dimensions. Not a virus scanner. */
export async function prepareResidencePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40_000_000) throw new Error('Choose a photo smaller than 40 megapixels.');
    const ratio = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio)); canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Your browser could not prepare the photo.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('Could not prepare this photo.')), 'image/webp', 0.8));
    if (blob.type !== 'image/webp' || blob.size > 2 * 1024 * 1024) throw new Error('The prepared photo is too large. Choose a smaller photo.');
    return blob;
  } finally { bitmap.close(); }
}