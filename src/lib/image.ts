/**
 * Shrinks a photo in the browser before upload: max 1400 px on the longest
 * side, saved as WebP, lowering quality until it is under ~180 KB.
 * Keeps 2000+ designs × 4 photos inside Supabase's free 1 GB.
 */
const MAX_SIDE = 1400;
const TARGET_BYTES = 180 * 1024;

export async function compressImage(file: File | Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  let scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));

  for (let attempt = 0; attempt < 6; attempt++) {
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not read this photo.");
    ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);

    for (const quality of [0.82, 0.72, 0.62]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob) throw new Error("This browser cannot save WebP photos. Please use Chrome.");
      if (blob.size <= TARGET_BYTES) {
        bitmap.close();
        return blob;
      }
      if (attempt === 5 && quality === 0.62) {
        bitmap.close();
        return blob; // smallest we could get
      }
    }
    scale *= 0.8; // still too big: make it smaller and try again
  }
  bitmap.close();
  throw new Error("Could not shrink this photo.");
}
