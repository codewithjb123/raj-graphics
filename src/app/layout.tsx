import type { Metadata, Viewport } from "next";
import { bodyFont, headingFont, headingFontGu } from "./fonts";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Raj Graphics, Surat – Kankotri & Invitation Cards",
  description:
    "Wedding kankotri, invitation cards and printing in Surat. See all designs with prices and enquire on WhatsApp.",
  openGraph: {
    siteName: "Raj Graphics",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Raj Graphics, Surat" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a2a5e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${headingFont.variable} ${headingFontGu.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
