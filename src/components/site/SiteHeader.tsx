import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { href, t, type Lang } from "@/lib/i18n";
import { LangToggle, LangToggleWithPath } from "./LangToggle";

export function SiteHeader({ lang }: { lang: Lang }) {
  const nav = [
    { path: "/", label: t(lang, "home") },
    { path: "/popular", label: t(lang, "popular") },
    { path: "/offers", label: t(lang, "todaysOffers") },
  ];
  return (
    <header className="sticky top-0 z-20 border-b-[3px] border-accent bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6 sm:py-3">
        <Link href={href(lang, "/")} className="flex flex-col gap-0.5" aria-label="Raj Graphics – home">
          <Image src="/logo.png" alt="Raj Graphics" width={160} height={84} priority className="h-10 w-auto sm:h-14" />
          <span className="text-[11px] text-muted sm:text-xs">{t(lang, "tagline")}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.path}
              href={href(lang, n.path)}
              className="rounded-full px-4 py-2 text-[15px] font-semibold text-ink hover:bg-tile"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <Suspense fallback={<LangToggle lang={lang} />}>
          <LangToggleWithPath lang={lang} />
        </Suspense>
      </div>
    </header>
  );
}
