import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDesign, getPrebuildCodes, type DesignDetail } from "@/lib/catalog";
import { categoryName, formatDate, href, isLang, t, type Lang } from "@/lib/i18n";
import { formatRupees, whatsappMessage } from "@/lib/pricing";
import { CardGrid, DesignCard } from "@/components/site/DesignCard";
import { Gallery } from "@/components/site/Gallery";
import { BackIcon, BoxIcon } from "@/components/site/Icons";
import { Loading, PageShell, SectionTitle } from "@/components/site/PageShell";
import { ViewCounter } from "@/components/site/ViewCounter";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

type Params = Promise<{ lang: string; code: string }>;

export async function generateStaticParams() {
  const codes = await getPrebuildCodes();
  // At least one entry is required; unknown codes are made on first visit
  return (codes.length ? codes : ["RG-0001"]).map((code) => ({ code }));
}

export default function DesignPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <DesignContent params={params} />
    </Suspense>
  );
}

async function DesignContent({ params }: { params: Params }) {
  const { lang, code: rawCode } = await params;
  if (!isLang(lang)) notFound();
  const code = decodeURIComponent(rawCode);
  const data = await getDesign(code);
  if (!data) notFound();
  const { design: d, similar } = data;
  const title = d.name || (d.category ? categoryName(d.category, lang) : d.code);

  return (
    <PageShell lang={lang} hideFloating>
      <ViewCounter code={d.code} />
      <div className="w-full">
        <div className="px-2 py-1 sm:px-4 sm:py-3">
          <Link
            href={d.category ? href(lang, `/category/${d.category.slug}`) : href(lang, "/")}
            className="inline-flex min-h-11 items-center gap-1 px-2 font-semibold text-brand"
          >
            <BackIcon size={20} />
            {d.category ? categoryName(d.category, lang) : t(lang, "home")}
          </Link>
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-6">
        <div className="lg:sticky lg:top-28 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-line">
        <Gallery photos={d.photos} alt={`${d.code} ${d.name}`.trim()} labels={{ photo: t(lang, "photo"), swipe: t(lang, "swipe") }}>
          {d.offer && (
            <span className="absolute left-3 top-3 rounded-md bg-offer px-2.5 py-1 text-xs font-bold text-white">
              {d.offer.percent}% {t(lang, "off")}
            </span>
          )}
          {d.trending && (
            <span className="absolute right-3 top-3 rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-ink">
              {t(lang, "trending")}
            </span>
          )}
        </Gallery>
        </div>

        <div className="flex flex-col gap-4 px-4 pt-4 lg:px-0 lg:pt-0">
          <div className="flex flex-col gap-1">
            <span className="text-sm text-muted">
              {t(lang, "designCode")}: <b className="text-ink">{d.code}</b>
            </span>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{title}</h1>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {d.category && <Chip>{categoryName(d.category, lang)}</Chip>}
              <Chip>{t(lang, d.range)}</Chip>
              {d.popular && <Chip>{t(lang, "popular")}</Chip>}
            </div>
          </div>

          <PriceBox d={d} lang={lang} />

          <div className="flex items-center gap-3 rounded-2xl border border-accent bg-[#e8f6fc] px-4 py-3 text-brand">
            <BoxIcon />
            <div className="flex flex-col">
              <span className="text-base font-bold text-ink">
                {t(lang, "minimumOrder")}: {d.minQty} {t(lang, "cards")}
              </span>
              <span className="text-[13px] text-muted">{t(lang, "priceMayChange")}</span>
            </div>
          </div>

          <Details d={d} lang={lang} />

          <div className="flex flex-col gap-1.5">
            <WhatsAppButton lang={lang} code={d.code} />
            <span className="text-center text-xs text-muted">
              {t(lang, "whatsappWillSay")} “{whatsappMessage(d.code)}”
            </span>
          </div>

        </div>
        </div>

        {similar.length > 0 && (
          <section className="px-4 pt-8 sm:px-6">
            <SectionTitle title={t(lang, "similar")} />
            <CardGrid>
              {similar.map((item) => (
                <DesignCard key={item.code} item={item} lang={lang} />
              ))}
            </CardGrid>
          </section>
        )}
      </div>
    </PageShell>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-tile px-3 py-1 text-xs font-semibold text-brand">{children}</span>;
}

function PriceBox({ d, lang }: { d: DesignDetail; lang: Lang }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-line bg-white px-4 py-3.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="text-3xl font-bold text-brand">{formatRupees(d.final)}</span>
        {d.offer && (
          <>
            <span className="text-lg text-muted line-through">{formatRupees(d.price)}</span>
            <span className="text-sm font-bold text-offer">
              {t(lang, "save")} {d.offer.percent}%
            </span>
          </>
        )}
      </div>
      <span className="text-sm text-muted">{t(lang, "perCard")}</span>
      {d.offer?.ends && (
        <span className="text-sm font-semibold text-offer">
          {t(lang, "offerEnds")} {formatDate(d.offer.ends, lang)}
        </span>
      )}
    </div>
  );
}

function Details({ d, lang }: { d: DesignDetail; lang: Lang }) {
  const rows: [string, string][] = [
    [t(lang, "designCode"), d.code],
    ...(d.category ? [[t(lang, "type"), categoryName(d.category, lang)] as [string, string]] : []),
    [t(lang, "range"), t(lang, d.range)],
    ...(d.size ? [[t(lang, "size"), d.size] as [string, string]] : []),
    ...(d.paper ? [[t(lang, "paper"), d.paper] as [string, string]] : []),
    ...(d.readyInDays ? [[t(lang, "readyIn"), `${d.readyInDays} ${t(lang, "days")}`] as [string, string]] : []),
  ];
  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">{t(lang, "details")}</h2>
      <dl className="overflow-hidden rounded-2xl border border-line bg-white text-[15px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-[#e8eef5] px-4 py-3 last:border-b-0">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
