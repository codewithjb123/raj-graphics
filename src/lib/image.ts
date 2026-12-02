/**
 * Photo handling in the browser, before upload:
 * - shrink to max 1400 px on the longest side, saved as WebP under ~180 KB
 *   (keeps 2000+ designs × 4 photos inside Supabase's free 1 GB)
 * - optionally burn in the Raj Graphics logo watermark (PDF Kankotri)
 */
const MAX_SIDE = 1400;
const TARGET_BYTES = 180 * 1024;

type Source = ImageBitmap | HTMLCanvasElement;

export interface PrepareOptions {
  /** Logo to tile across the picture. Burned in, so it can't be removed. */
  watermark?: ImageBitmap | null;
}

/** Shrinks a photo (and adds the watermark if asked). */
export async function compressImage(file: File | Blob, options: PrepareOptions = {}): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    return await encodeSource(bitmap, options);
  } finally {
    bitmap.close();
  }
}

/** Same as compressImage, for something already drawn on a canvas (e.g. a PDF page). */
export async function compressCanvas(canvas: HTMLCanvasElement, options: PrepareOptions = {}): Promise<Blob> {
  return encodeSource(canvas, options);
}

async function encodeSource(source: Source, { watermark }: PrepareOptions): Promise<Blob> {
  let scale = Math.min(1, MAX_SIDE / Math.max(source.width, source.height));

  for (let attempt = 0; attempt < 6; attempt++) {
    const w = Math.round(source.width * scale);
    const h = Math.round(source.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not read this picture.");
    ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);
    if (watermark) drawWatermark(ctx, w, h, watermark);

    for (const quality of [0.82, 0.72, 0.62]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob) throw new Error("This browser cannot save WebP pictures. Please use Chrome.");
      if (blob.size <= TARGET_BYTES || (attempt === 5 && quality === 0.62)) return blob;
    }
    scale *= 0.85; // still too big: make it smaller and try again
  }
  throw new Error("Could not shrink this picture.");
}

/**
 * Tiles the logo diagonally across the whole picture, see-through, so the
 * design stays visible but can't be reused without the Raj Graphics logo.
 */
export function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number, logo: ImageBitmap) {
  const logoW = Math.max(80, Math.round(Math.min(w, h) * 0.26));
  const logoH = Math.round((logo.height / logo.width) * logoW);
  const stepX = Math.round(logoW * 1.35);
  const stepY = Math.round(logoH * 2.0);
  const diagonal = Math.ceil(Math.hypot(w, h));

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate((-28 * Math.PI) / 180);
  for (let row = 0, y = -diagonal / 2; y < diagonal / 2; y += stepY, row++) {
    const shift = row % 2 ? stepX / 2 : 0; // brick pattern, no straight gaps
    for (let x = -diagonal / 2 - shift; x < diagonal / 2; x += stepX) {
      // soft white halo keeps the logo visible on dark designs too
      ctx.globalAlpha = 0.22;
      ctx.shadowColor = "rgba(255,255,255,0.9)";
      ctx.shadowBlur = Math.max(2, logoW * 0.04);
      ctx.drawImage(logo, x, y, logoW, logoH);
    }
  }
  ctx.restore();
}

let logoPromise: Promise<ImageBitmap> | null = null;

/** The transparent Raj Graphics logo, loaded once. */
export function loadWatermarkLogo(): Promise<ImageBitmap> {
  logoPromise ??= fetch("/logo.png")
    .then((r) => {
      if (!r.ok) throw new Error("Could not load the logo for the watermark.");
      return r.blob();
    })
    .then((b) => createImageBitmap(b))
    .catch((err) => {
      logoPromise = null;
      throw err;
    });
  return logoPromise;
}
