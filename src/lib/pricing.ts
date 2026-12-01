import type { Design } from "./types";

/** Today's date as YYYY-MM-DD in India time, so offers end at midnight IST. */
export function todayIST(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

/** An offer counts only if it has a percent and has not passed its end date. */
export function isOfferActive(d: Pick<Design, "offer_percent" | "offer_ends">, now: Date = new Date()): boolean {
  if (!d.offer_percent || d.offer_percent <= 0) return false;
  if (!d.offer_ends) return true;
  return d.offer_ends >= todayIST(now);
}

/** Price per card the customer pays today (rounded to the nearest rupee). */
export function finalPrice(d: Pick<Design, "price" | "offer_percent" | "offer_ends">, now: Date = new Date()): number {
  const price = Number(d.price);
  if (!isOfferActive(d, now)) return Math.round(price);
  return Math.round((price * (100 - (d.offer_percent as number))) / 100);
}

export function formatRupees(n: number): string {
  return "₹" + new Intl.NumberFormat("en-IN").format(n);
}

/** WhatsApp link that opens a chat with the shop, with the design code filled in. */
export function whatsappLink(code?: string): string {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  let text = code ? whatsappMessage(code) : "Hi Raj Graphics, I want to see your designs";
  if (code && site) text += `\n${site}/design/${encodeURIComponent(code)}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function whatsappMessage(code: string): string {
  return `Hi Raj Graphics, I want design ${code}`;
}
