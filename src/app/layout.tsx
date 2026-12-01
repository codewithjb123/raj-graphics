import type { Metadata } from "next";
import { Hind_Vadodara } from "next/font/google";
import "./globals.css";

// Hind Vadodara covers both English and Gujarati
const hind = Hind_Vadodara({
  variable: "--font-hind",
  subsets: ["latin", "gujarati"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Raj Graphics, Surat – Kankotri & Invitation Cards",
  description:
    "Wedding kankotri, invitation cards and printing in Surat. See all designs with prices and enquire on WhatsApp.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hind.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
