import Link from "next/link";
import { href, t, type Lang } from "@/lib/i18n";
import type { DesignForMessage } from "@/lib/whatsapp";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppButton } from "./WhatsAppButton";
import { BadgeOffset } from "./BadgeOffset";
import { BackIcon } from "./Icons";
import { Lotus } from "./Ornaments";

/** Each page has its own background colour wash and gold pattern. */
export type PageTheme = "home" | "category" | "range" | "offers" | "popular" | "search" | "design";

const PATTERN: Record<PageTheme, string> = {
  home: "pattern-flower",
  category: "pattern-jaal",
  range: "pattern-arches",
  offers: "pattern-stars",
  popular: "pattern-rangoli",
  search: "pattern-lotus",
  design: "pattern-flower",
};

/** Header + content + footer + floating WhatsApp button, for every customer page. */
export function PageShell({
  lang,
  theme,
  children,
  hideFloating = false,
}: {
  lang: Lang;
  theme: PageTheme;
  children: React.ReactNode;
  hideFloating?: boolean;
}) {
  return (
    <div lang={lang} className={`page-${theme} relative flex min-h-full flex-1 flex-col`}>
      {/* faint gold pattern behind the whole page */}
      <div className={`${PATTERN[theme]} pointer-events-none fixed inset-0 -z-0 opacity-[0.35]`} aria-hidden="true" />
      <SiteHeader lang={lang} />
      <main className="relative mx-auto w-full max-w-6xl flex-1">{children}</main>
      <SiteFooter lang={lang} />
      {!hideFloating && <WhatsAppButton lang={lang} floating />}
      <BadgeOffset />
    </div>
  );
}

export function BackLink({ lang, path = "/", label }: { lang: Lang; path?: string; label?: string }) {
  return (
    <Link href={href(lang, path)} className="inline-flex min-h-11 w-fit items-center gap-1 font-semibold text-navy">
      <BackIcon size={20} />
      {label ?? t(lang, "home")}
    </Link>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="flex items-center gap-2 font-heading text-[22px] font-bold text-navy sm:text-3xl">
          <Lotus className="h-5 w-6 flex-none text-gold sm:h-6 sm:w-7" />
          {title}
        </h2>
        <span className="gold-rule ml-8 h-[2px] w-24 sm:ml-9" aria-hidden="true" />
      </div>
      {action}
    </div>
  );
}

export function Loading() {
  return (
    <div className="flex items-center justify-center gap-2 p-16 text-muted">
      <span className="rg-spinner text-gold" aria-hidden="true" />
      <span>Loading…</span>
    </div>
  );
}

export type { DesignForMessage };
