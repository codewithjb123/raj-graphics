import { getDesign } from "@/lib/catalog";

/**
 * Preview picture for WhatsApp / Facebook / Google when a design link is shared.
 * WhatsApp does not reliably show WebP, so the main photo is turned into a
 * 1200×630 JPEG (well under WhatsApp's size limit) on an ivory background.
 */
const W = 1200;
const H = 630;

export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const fallback = new URL("/og.jpg", _req.url);

  const data = await getDesign(decodeURIComponent(code)).catch(() => null);
  const photo = data?.design.mainPhoto;
  if (!photo) return Response.redirect(fallback, 302);

  try {
    const res = await fetch(photo);
    if (!res.ok) throw new Error(`photo ${res.status}`);
    const input = Buffer.from(await res.arrayBuffer());
    const sharp = (await import("sharp")).default;

    // Photo fitted inside the card, with a thin gold frame around it
    const inner = await sharp(input)
      .resize(W - 80, H - 60, { fit: "inside", withoutEnlargement: false })
      .extend({ top: 6, bottom: 6, left: 6, right: 6, background: "#c9a227" })
      .toBuffer();

    const jpeg = await sharp({ create: { width: W, height: H, channels: 3, background: "#fbf7ef" } })
      .composite([{ input: inner, gravity: "centre" }])
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();

    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        // shared links are re-checked rarely; refresh daily
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return Response.redirect(fallback, 302);
  }
}
