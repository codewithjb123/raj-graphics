/**
 * The website's public address, used for WhatsApp/Google previews.
 * NEXT_PUBLIC_SITE_URL wins; on Netlify the build also provides URL automatically.
 */
export function siteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000";
  return url.replace(/\/$/, "");
}
