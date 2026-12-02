import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDesign, getPrebuildCodes, type DesignDetail } from "@/lib/catalog";
import { categoryName, formatDate, isLang, t, type Lang } from "@/lib/i18n";
import { formatRupees } from "@/lib/pricing";
import { buildMessage, type DesignForMessage } from "@/lib/whatsapp";
import { CardGrid, DesignCard } from "@/components/site/DesignCard";
import { Gallery } from "@/components/site/Gallery";
import { BoxIcon, ChatIcon } from "@/components/site/Icons";
import { Mandala, OrnamentDivider } from "@/components/site/Ornaments";
import { BackLink, Loading, PageShell, SectionTitle } from "@/components/site/PageShell";
import { ViewCounter } from "@/components/site/ViewCounter";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { WhatsAppLink } from "@/components/site/WhatsAppLink";

type Params = Promise<{ lang: string; code: string }>;

export async function generateStaticParams() {
  const codes = await getPrebuildCodes();
  // At least one entry is required; unknown codes are made on first visit
  return (codes.length ? codes : ["RG-0001"]).map((code) => ({ code }));
}

/** Title, description and photo that WhatsApp/Google show when the link is shared. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, code: rawCode } = await params;
  const code = decodeURIComponent(rawCode);
  const data = isLang(lang) ? await getDesign(code) : null;
  if (!data) return { title: "Raj Graphics, Surat" };
  const d = data.design;
  const kind = d.category ? d.category.name_en : "Kankotri";
  const title = `${d.code}${d.name ? ` – ${d.name}` : ` – ${kind}`} | Raj Graphics, Surat`;
  const offerText = d.offer ? ` (${d.offer.percent}% off)` : "";
  const description = d.isPdf
    ? `${formatRupees(d.final)} per PDF${offerText} · Digital invitation · ${d.photoCount} pages`
    : `${formatRupees(d.final)} per card${offerText} · Min ${d.minQty} cards · ${kind}`;
  const image = `/og/design/${encodeURIComponent(d.code)}`;
  return {
    title,
    description,
    alternates: { canonical: `/design/${encodeURIComponent(d.code)}` },
    openGraph: {
      title,
      description,
      url: `/design/${encodeURIComponent(d.code)}`,
      type: "website",
      images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: `${d.code} ${kind}` }],
    },
  };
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
  const message: DesignForMessage = {
    code: d.code,
    name: d.name || undefined,
    price: d.final,
    minQty: d.minQty,
    unit: d.isPdf ? "pdf" : "card",
  };

  return (
    <PageShell lang={lang} theme="design" hideFloating>
      <ViewCounter code={d.code} />
      <Mandala className="pointer-events-none absolute -left-40 top-24 hidden h-[34rem] w-[34rem] animate-spin-slow opacity-[0.12] lg:block" />

      <div className="relative w-full pb-24 lg:pb-0">
        <div className="px-4 py-2 sm:px-6 sm:py-4">
          <BackLink
            lang={lang}
            path={d.category ? `/category/${d.category.slug}` : "/"}
            label={d.category ? categoryName(d.category, lang) : undefined}
          />
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-6">
          {/* Photos in a gold frame */}
          <div className="sm:px-6 lg:sticky lg:top-28 lg:px-0">
            <div className="overflow-hidden bg-white p-0 shadow-[0_10px_40px_#0a2a5e1f] ring-1 ring-gold/40 sm:rounded-[28px] sm:p-2">
              <div className="overflow-hidden sm:rounded-[22px]">
                <Gallery photos={d.photos} alt={`${d.code} ${d.name}`.trim()} labels={{ photo: t(lang, d.isPdf ? "page" : "photo"), swipe: t(lang, d.isPdf ? "swipePages" : "swipe") }}>
                  {d.offer && (
                    <span className="absolute left-3 top-3 rounded-full bg-offer px-3 py-1 text-xs font-bold text-white shadow">
                      {d.offer.percent}% {t(lang, "off")}
                    </span>
                  )}
                  {d.trending && (
                    <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-navy-deep shadow">
                      ★ {t(lang, "trending")}
                    </span>
                  )}
                </Gallery>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 px-4 pt-5 sm:px-6 lg:px-0 lg:pt-0">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold-dark">
                {t(lang, "designCode")} · {d.code}
              </span>
              <h1 className="font-heading text-3xl font-bold leading-tight text-navy sm:text-4xl">{title}</h1>
              <div className="flex flex-wrap gap-1.5">
                {d.category && <Chip>{categoryName(d.category, lang)}</Chip>}
                <Chip>{t(lang, d.range)}</Chip>
                {d.popular && <Chip>★ {t(lang, "popular")}</Chip>}
              </div>
            </div>

            <PriceBox d={d} lang={lang} />

            {d.isPdf ? (
              <div className="flex items-start gap-3 rounded-2xl bg-white px-4 py-3 text-gold-dark ring-1 ring-gold/40">
                <PdfIcon />
                <div className="flex flex-col gap-0.5">
                  <span className="text-base font-bold text-navy">
                    {t(lang, "digitalTitle")} · {d.photoCount} {t(lang, "pagesWord")}
                  </span>
                  <span className="text-[13px] leading-snug text-muted">{t(lang, "digitalNote")}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-gold-dark ring-1 ring-gold/40">
                <BoxIcon />
                <div className="flex flex-col">
                  <span className="text-base font-bold text-navy">
                    {t(lang, "minimumOrder")}: {d.minQty} {t(lang, "cards")}
                  </span>
                  {d.impressions && (
                    <span className="text-base font-bold text-navy">
                      {t(lang, "impression")}: {d.impressions}
                    </span>
                  )}
                  <span className="text-[13px] text-muted">{t(lang, "priceMayChange")}</span>
                </div>
              </div>
            )}

            <div className="hidden flex-col gap-2 lg:flex">
              <WhatsAppButton lang={lang} design={message} />
              <MessagePreview message={message} lang={lang} />
            </div>

            <Details d={d} lang={lang} />

            <div className="flex flex-col gap-2 lg:hidden">
              <MessagePreview message={message} lang={lang} />
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="px-4 pt-12 sm:px-6">
            <SectionTitle title={t(lang, "similar")} />
            <CardGrid>
              {similar.map((item) => (
                <DesignCard key={item.code} item={item} lang={lang} />
              ))}
            </CardGrid>
          </section>
        )}
      </div>

      {/* Phones: price + WhatsApp always at the bottom of the screen */}
      <div
        className="fixed inset-x-0 z-30 border-t border-gold/40 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_#0a2a5e1a] backdrop-blur transition-[bottom] duration-300 lg:hidden"
        style={{ bottom: "var(--badge-offset, 0px)" }}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex flex-col leading-tight">
            <span className="text-xl font-bold text-navy">{formatRupees(d.final)}</span>
            <span className="text-xs text-muted">
              {d.isPdf ? t(lang, "perPdf") : `${t(lang, "perCard")} · ${t(lang, "min")} ${d.minQty}`}
            </span>
          </div>
          <WhatsAppLink
            design={message}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 text-[15px] font-bold text-white shadow-lg shadow-whatsapp/30"
          >
            <ChatIcon />
            {t(lang, "enquireOnWhatsApp")}
          </WhatsAppLink>
        </div>
      </div>
    </PageShell>
  );
}

function MessagePreview({ message, lang }: { message: DesignForMessage; lang: Lang }) {
  return (
    <div className="rounded-2xl bg-[#e7f6ec] px-4 py-3 text-[13px] text-[#1b3a28] ring-1 ring-[#bfe3cb]">
      <span className="mb-1 block text-xs font-semibold text-[#3e6b4f]">{t(lang, "whatsappWillSay")}</span>
      <span className="whitespace-pre-line">{buildMessage(message)}</span>
      <span className="block text-[#3e6b4f]">{t(lang, "linkWithPhoto")}</span>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy ring-1 ring-gold/40">{children}</span>;
}

function PriceBox({ d, lang }: { d: DesignDetail; lang: Lang }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#071c40,#0e4c9f)] px-5 py-5 text-white shadow-lg">
      <div className="pattern-jaal absolute inset-0 opacity-15" aria-hidden="true" />
      <div className="relative flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-4xl font-bold tracking-tight text-white">{formatRupees(d.final)}</span>
          {d.offer && (
            <>
              <span className="text-lg text-white/70 line-through">{formatRupees(d.price)}</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white ring-1 ring-white/40">
                {t(lang, "save")} {d.offer.percent}%
              </span>
            </>
          )}
        </div>
        <span className="text-sm text-white/85">{t(lang, d.isPdf ? "perPdf" : "perCard")}</span>
        {d.offer?.ends && (
          <span className="text-sm font-semibold text-white">
            {t(lang, "offerEnds")} {formatDate(d.offer.ends, lang)}
          </span>
        )}
      </div>
    </div>
  );
}

function Details({ d, lang }: { d: DesignDetail; lang: Lang }) {
  const rows: [string, string][] = [
    [t(lang, "designCode"), d.code],
    ...(d.category ? [[t(lang, "type"), categoryName(d.category, lang)] as [string, string]] : []),
    [t(lang, "range"), t(lang, d.range)],
    ...(d.isPdf ? [[t(lang, "pagesLabel"), String(d.photoCount)] as [string, string]] : []),
    ...(!d.isPdf && d.impressions ? [[t(lang, "impression"), String(d.impressions)] as [string, string]] : []),
    ...(d.size ? [[t(lang, "size"), d.size] as [string, string]] : []),
    ...(d.paper ? [[t(lang, "paper"), d.paper] as [string, string]] : []),
    ...(d.readyInDays ? [[t(lang, "readyIn"), `${d.readyInDays} ${t(lang, "days")}`] as [string, string]] : []),
  ];
  return (
    <section>
      <div className="mb-2 flex items-center gap-3">
        <h2 className="font-heading text-xl font-bold text-navy">{t(lang, "details")}</h2>
        <OrnamentDivider />
      </div>
      <dl className="overflow-hidden rounded-2xl bg-white text-[15px] ring-1 ring-gold/30">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-gold/15 px-4 py-3 last:border-b-0">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-semibold text-navy">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function PdfIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="mt-0.5 flex-none">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 15h6M9 18h4" />
    </svg>
  );
}
