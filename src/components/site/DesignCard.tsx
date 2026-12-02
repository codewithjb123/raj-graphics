import Image from "next/image";
import Link from "next/link";
import type { CardItem } from "@/lib/catalog";
import { categoryName, formatDate, href, t, type Lang } from "@/lib/i18n";
import { formatRupees } from "@/lib/pricing";

/** One design in a grid: main photo only, with badges, price and minimum quantity. */
export function DesignCard({ item, lang, showEnds = false }: { item: CardItem; lang: Lang; showEnds?: boolean }) {
  return (
    <Link
      href={href(lang, `/design/${encodeURIComponent(item.code)}`)}
      className="group flex flex-col overflow-hidden rounded-[20px] bg-white text-ink shadow-[0_2px_10px_#0a2a5e14] ring-1 ring-gold/20 transition-shadow duration-300 hover:shadow-[0_10px_30px_#0a2a5e26] hover:ring-gold/60"
    >
      <div className="relative aspect-square overflow-hidden bg-cream">
        {item.mainPhoto ? (
          <Image
            src={item.mainPhoto}
            alt={`${item.code} ${item.name}`.trim()}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center font-heading text-lg text-gold-dark">{item.code}</span>
        )}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent" />
        {item.offer && (
          <span className="absolute left-2 top-2 rounded-full bg-offer px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
            {item.offer.percent}% {t(lang, "off")}
          </span>
        )}
        {item.trending && (
          <span className="absolute right-2 top-2 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-navy-deep shadow">
            ★ {t(lang, "trending")}
          </span>
        )}
        {item.isPdf && (
          <span className="absolute bottom-2 left-2 rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold text-white ring-1 ring-gold/60">
            {t(lang, "pdfBadge")}
          </span>
        )}
        {item.photoCount > 1 && (
          <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-navy backdrop-blur">
            {item.photoCount} {t(lang, item.isPdf ? "pagesWord" : "photos")}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 px-3 pb-3 pt-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gold-dark">
          {item.code} · {t(lang, item.range)}
        </span>
        {(item.name || item.category) && (
          <span className="line-clamp-1 text-[13px] font-semibold text-ink">
            {item.name || (item.category ? categoryName(item.category, lang) : "")}
          </span>
        )}
        <span className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-lg font-bold text-navy">{formatRupees(item.final)}</span>
          {item.offer && <span className="text-[13px] text-muted line-through">{formatRupees(item.price)}</span>}
          <span className="text-xs text-muted">/ {t(lang, item.isPdf ? "perPdf" : "perCard")}</span>
        </span>
        <span className="text-xs text-muted">
          {item.isPdf ? t(lang, "digitalTitle") : `${t(lang, "min")} ${item.minQty} ${t(lang, "cards")}`}
        </span>
        {!item.isPdf && item.impressions && (
          <span className="text-xs text-muted">
            {t(lang, "impression")}: <b className="font-semibold text-navy">{item.impressions}</b>
          </span>
        )}
        {showEnds && item.offer?.ends && (
          <span className="mt-0.5 text-xs font-semibold text-offer">
            {t(lang, "offerEnds")} {formatDate(item.offer.ends, lang)}
          </span>
        )}
      </div>
    </Link>
  );
}

export function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">{children}</div>;
}
