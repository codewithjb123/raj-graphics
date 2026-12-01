import { Hind_Vadodara, Noto_Serif_Gujarati, Playfair_Display } from "next/font/google";

// Body text: Hind Vadodara (English + Gujarati)
export const bodyFont = Hind_Vadodara({
  variable: "--font-hind",
  subsets: ["latin", "gujarati"],
  weight: ["400", "500", "600", "700"],
});

// Headings: elegant serif – Playfair Display for English, Noto Serif Gujarati for Gujarati
export const headingFont = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
});

export const headingFontGu = Noto_Serif_Gujarati({
  variable: "--font-serif-gu",
  subsets: ["gujarati"],
  weight: ["600", "700"],
});
