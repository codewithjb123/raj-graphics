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
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white text-ink"
    >
      <div className="relative aspect-square bg-tile">
        {item.mainPhoto ? (
          <Image
            src={item.mainPhoto}
            alt={`${item.code} ${item.name}`.trim()}
            fill
            sizes="(max-width: 640px) 50vw, 240px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-muted">{item.code}</span>
        )}
        {item.offer && (
          <span className="absolute left-2 top-2 rounded-md bg-offer px-2 py-0.5 text-[11px] font-bold text-white">
            {item.offer.percent}% {t(lang, "off")}
          </span>
        )}
        {item.trending && (
          <span className="absolute right-2 top-2 rounded-md bg-accent px-2 py-0.5 text-[11px] font-bold text-ink">
            {t(lang, "trending")}
          </span>
        )}
        {item.photoCount > 1 && (
          <span className="absolute bottom-2 right-2 rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-semibold text-white">
            {item.photoCount} {t(lang, "photos")}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 px-2.5 pb-3 pt-2">
        <span className="text-xs text-muted">
          {item.code}
          {item.category ? ` · ${categoryName(item.category, lang)}` : ""}
        </span>
        <span className="text-[13px] text-muted">{t(lang, item.range)}</span>
        <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-lg font-bold text-brand">{formatRupees(item.final)}</span>
          {item.offer && <span className="text-[13px] text-muted line-through">{formatRupees(item.price)}</span>}
        </span>
        <span className="text-xs text-muted">
          {t(lang, "perCard")} · {t(lang, "min")} {item.minQty} {t(lang, "cards")}
        </span>
        {showEnds && item.offer?.ends && (
          <span className="text-xs font-semibold text-offer">
            {t(lang, "offerEnds")} {formatDate(item.offer.ends, lang)}
          </span>
        )}
      </div>
    </Link>
  );
}

export function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{children}</div>;
}
