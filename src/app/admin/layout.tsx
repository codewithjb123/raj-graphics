import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin – Raj Graphics",
  robots: { index: false, follow: false }, // keep admin pages out of Google
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-full flex-1 flex-col bg-surface">{children}</div>;
}
