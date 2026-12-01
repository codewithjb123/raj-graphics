import Image from "next/image";
import Link from "next/link";
import { SHOP } from "@/lib/shop";
import { href, t, type Lang } from "@/lib/i18n";
import { RANGES, RANGE_SLUG } from "@/lib/types";
import { OrnamentDivider } from "./Ornaments";

export function SiteFooter({ lang }: { lang: Lang }) {
  const address = lang === "gu" && SHOP.addressGu ? SHOP.addressGu : SHOP.addressEn;
  const hours = lang === "gu" && SHOP.hoursGu ? SHOP.hoursGu : SHOP.hoursEn;
  const hasContact = address || SHOP.phone || hours || SHOP.mapsUrl;

  return (
    <footer className="relative mt-16 overflow-hidden bg-navy-deep pb-24 text-[#dfe7f3] sm:pb-12">
      <div className="pattern-jaal absolute inset-0 opacity-25" aria-hidden="true" />
      <div className="gold-rule relative h-[2px] w-full" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-8 px-4 pt-10 sm:grid-cols-3 sm:px-6">
        <div className="flex flex-col gap-3">
          <span className="inline-flex w-fit rounded-xl bg-white px-3 py-2">
            <Image src="/logo.png" alt="Raj Graphics" width={120} height={62} className="h-10 w-auto" />
          </span>
          <p className="text-sm leading-relaxed text-[#b9c6dc]">{t(lang, "madeFor")}</p>
        </div>

        <nav aria-label={t(lang, "explore")} className="flex flex-col gap-2 text-sm">
          <span className="font-heading text-lg text-gold-light">{t(lang, "explore")}</span>
          <Link href={href(lang, "/popular")} className="w-fit hover:text-white">
            {t(lang, "mostPopular")}
          </Link>
          <Link href={href(lang, "/offers")} className="w-fit hover:text-white">
            {t(lang, "todaysOffers")}
          </Link>
          {RANGES.map((r) => (
            <Link key={r} href={href(lang, `/range/${RANGE_SLUG[r]}`)} className="w-fit hover:text-white">
              {t(lang, r)}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-2 text-sm">
          <span className="font-heading text-lg text-gold-light">{t(lang, "visitUs")}</span>
          <span className="font-semibold text-white">{SHOP.name}, Surat</span>
          {address && <span>{address}</span>}
          {SHOP.phone && (
            <a href={`tel:${SHOP.phone.replace(/[^\d+]/g, "")}`} className="w-fit underline decoration-gold/60 underline-offset-4">
              {SHOP.phone}
            </a>
          )}
          {hours && (
            <span>
              {t(lang, "hours")}: {hours}
            </span>
          )}
          {SHOP.mapsUrl && (
            <a href={SHOP.mapsUrl} target="_blank" rel="noopener noreferrer" className="w-fit text-gold-light underline underline-offset-4">
              {t(lang, "directions")} ↗
            </a>
          )}
          {!hasContact && <span className="text-[#b9c6dc]">Surat, Gujarat</span>}
        </div>
      </div>
      <div className="relative mt-10 flex flex-col items-center gap-2 px-4 text-xs text-[#8fa2c2]">
        <OrnamentDivider />
        <span>© {SHOP.name}, Surat</span>
      </div>
    </footer>
  );
}
