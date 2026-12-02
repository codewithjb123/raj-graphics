/**
 * WhatsApp links and message text.
 *
 * Phones: open the WhatsApp app straight away (whatsapp://), no "Continue to chat" page.
 * Computers: open WhatsApp Web straight away.
 * WhatsApp does not let websites attach photos, so the message carries a link
 * to the design page; WhatsApp then shows the design's photo as a preview.
 */

export interface DesignForMessage {
  code: string;
  name?: string;
  price?: number; // final price per card
  minQty?: number;
  unit?: "card" | "pdf"; // PDF Kankotri is priced per PDF, without a minimum
}

export function shopNumber(): string {
  return (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
}

export function buildMessage(design: DesignForMessage | undefined, pageUrl?: string): string {
  if (!design) return "Hi Raj Graphics, I want to see your kankotri designs.";
  const lines = ["Hi Raj Graphics, I want this design:", design.name ? `${design.code} – ${design.name}` : design.code];
  if (design.price !== undefined) {
    const price = "₹" + new Intl.NumberFormat("en-IN").format(design.price);
    if (design.unit === "pdf") lines.push(`Price: ${price} per PDF (digital invitation)`);
    else lines.push(design.minQty ? `Price: ${price} per card (min ${design.minQty} cards)` : `Price: ${price} per card`);
  }
  if (pageUrl) lines.push(pageUrl); // WhatsApp turns this into a photo preview
  return lines.join("\n");
}

/** Plain link that works everywhere (used before JavaScript loads). */
export function waMeLink(text: string): string {
  return `https://wa.me/${shopNumber()}?text=${encodeURIComponent(text)}`;
}

export function appLink(text: string): string {
  return `whatsapp://send?phone=${shopNumber()}&text=${encodeURIComponent(text)}`;
}

export function webLink(text: string): string {
  return `https://web.whatsapp.com/send?phone=${shopNumber()}&text=${encodeURIComponent(text)}`;
}

export function isPhoneOrTablet(ua: string, maxTouchPoints = 0, platform = ""): boolean {
  if (/Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua)) return true;
  return platform === "MacIntel" && maxTouchPoints > 1; // iPad in desktop mode
}
