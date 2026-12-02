"use client";

import { compressCanvas } from "./image";

/**
 * PDF Kankotri: turns each page of a PDF into a picture with the Raj Graphics
 * watermark burned in. Everything happens in the browser – the original PDF
 * is never uploaded.
 */
export const MAX_PDF_PAGES = 20;
const RENDER_SIDE = 1600; // draw a bit bigger, then shrink, for sharp text

export async function pdfToWatermarkedPages(
  file: File,
  logo: ImageBitmap,
  onProgress?: (done: number, total: number) => void,
  maxPages = MAX_PDF_PAGES,
): Promise<{ pages: Blob[]; totalPages: number }> {
  const pdfjs = await import("pdfjs-dist");
  // The helper file is copied to /public (same version as the package)
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  let doc;
  try {
    doc = await task.promise;
  } catch (err) {
    const name = (err as { name?: string })?.name;
    if (name === "PasswordException") throw new Error("This PDF has a password. Please save it without a password and try again.");
    throw new Error("Could not open this PDF. Please check the file and try again.");
  }

  const totalPages = doc.numPages;
  const count = Math.min(totalPages, maxPages);
  const pages: Blob[] = [];
  try {
    for (let n = 1; n <= count; n++) {
      onProgress?.(n - 1, count);
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const scale = RENDER_SIDE / Math.max(base.width, base.height);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not draw the PDF page.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      page.cleanup();

      pages.push(await compressCanvas(canvas, { watermark: logo }));
    }
    onProgress?.(count, count);
  } finally {
    await task.destroy();
  }
  return { pages, totalPages };
}
