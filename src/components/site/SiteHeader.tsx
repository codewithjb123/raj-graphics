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
    <header className="sticky top-0 z-20 bg-white/85 shadow-[0_1px_0_#c9a22733] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6 sm:py-2.5">
        <Link href={href(lang, "/")} className="flex flex-col gap-0.5" aria-label="Raj Graphics – home">
          <Image src="/logo.png" alt="Raj Graphics" width={160} height={82} priority className="h-10 w-auto self-start object-contain sm:h-13" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-dark sm:text-[11px]">
            {t(lang, "tagline")}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.path}
              href={href(lang, n.path)}
              className="group relative px-4 py-2 text-[15px] font-semibold text-navy"
            >
              {n.label}
              <span className="absolute inset-x-4 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-gold transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <Suspense fallback={<LangToggle lang={lang} />}>
          <LangToggleWithPath lang={lang} />
        </Suspense>
      </div>
      <div className="gold-rule h-[2px] w-full" aria-hidden="true" />
    </header>
  );
}
