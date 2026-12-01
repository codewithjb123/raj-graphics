import Link from "next/link";
import { href, t, type Lang } from "@/lib/i18n";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppButton } from "./WhatsAppButton";
import { BackIcon } from "./Icons";

/** Header + content + footer + floating WhatsApp button, for every customer page. */
export function PageShell({
  lang,
  children,
  whatsappCode,
  hideFloating = false,
}: {
  lang: Lang;
  children: React.ReactNode;
  whatsappCode?: string;
  hideFloating?: boolean;
}) {
  return (
    <div lang={lang} className="flex min-h-full flex-1 flex-col">
      <SiteHeader lang={lang} />
      <main className="mx-auto w-full max-w-6xl flex-1">{children}</main>
      <SiteFooter lang={lang} />
      {!hideFloating && <WhatsAppButton lang={lang} code={whatsappCode} floating />}
    </div>
  );
}

export function BackHome({ lang }: { lang: Lang }) {
  return (
    <Link href={href(lang, "/")} className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand">
      <BackIcon size={20} />
      {t(lang, "home")}
    </Link>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-bold sm:text-2xl">{title}</h2>
      {action}
    </div>
  );
}

export function Loading() {
  return (
    <div className="flex items-center justify-center gap-2 p-10 text-muted">
      <span className="rg-spinner" aria-hidden="true" />
      <span>Loading…</span>
    </div>
  );
}
