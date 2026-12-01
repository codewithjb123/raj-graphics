import { SHOP } from "@/lib/shop";
import { t, type Lang } from "@/lib/i18n";

export function SiteFooter({ lang }: { lang: Lang }) {
  const address = lang === "gu" && SHOP.addressGu ? SHOP.addressGu : SHOP.addressEn;
  const hours = lang === "gu" && SHOP.hoursGu ? SHOP.hoursGu : SHOP.hoursEn;
  return (
    <footer className="mt-12 bg-ink pb-28 pt-8 text-[#e6eef7] sm:pb-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col sm:px-6 gap-1.5 px-4 text-sm">
        <span className="text-base font-bold text-white">{SHOP.name}, Surat</span>
        {address && (
          <span>
            {t(lang, "address")}: {address}
          </span>
        )}
        {SHOP.phone && (
          <a href={`tel:${SHOP.phone.replace(/[^\d+]/g, "")}`} className="text-[#bfe6f5] underline">
            {t(lang, "phone")}: {SHOP.phone}
          </a>
        )}
        {hours && (
          <span>
            {t(lang, "hours")}: {hours}
          </span>
        )}
        {SHOP.mapsUrl && (
          <a href={SHOP.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-[#bfe6f5] underline">
            {t(lang, "directions")} ↗
          </a>
        )}
      </div>
    </footer>
  );
}
