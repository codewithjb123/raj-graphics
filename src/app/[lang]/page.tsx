import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getHomeData } from "@/lib/catalog";
import { categoryName, href, isLang, t, type Lang } from "@/lib/i18n";
import { RANGES, RANGE_SLUG } from "@/lib/types";
import { CardGrid, DesignCard } from "@/components/site/DesignCard";
import { Mandala, OrnamentDivider, Toran } from "@/components/site/Ornaments";
import { Loading, PageShell, SectionTitle } from "@/components/site/PageShell";
import { SearchBox } from "@/components/site/SearchBox";

export default function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Home params={params} />
    </Suspense>
  );
}

async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const data = await getHomeData();

  return (
    <PageShell lang={lang} theme="home">
      <Hero lang={lang} maxOffer={data.maxOffer} />

      <div className="flex flex-col gap-12 px-4 pt-10 sm:gap-16 sm:px-6 sm:pt-14">
        <section>
          <SectionTitle title={t(lang, "kankotriTypes")} />
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
            {data.categories.map((c) => (
              <Link key={c.id} href={href(lang, `/category/${c.slug}`)} className="group flex flex-col items-center gap-2 text-center">
                {/* arch-shaped frame, like a jharokha window */}
                <span className="relative block w-full rounded-t-full rounded-b-2xl bg-gradient-to-b from-gold-light to-gold p-[3px] shadow-[0_8px_20px_#0a2a5e1f]">
                  <span className="relative block aspect-square overflow-hidden sm:aspect-[4/5] rounded-t-full rounded-b-[14px] bg-cream">
                    {c.photo ? (
                      <Image
                        src={c.photo}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 190px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="pattern-flower flex h-full flex-col items-center justify-center gap-1 px-2">
                        <Mandala className="h-14 w-14 opacity-70" />
                        <span className="text-[11px] font-semibold text-gold-dark">{t(lang, "comingSoonShort")}</span>
                      </span>
                    )}
                  </span>
                </span>
                <span className="font-heading text-[16px] font-bold leading-tight text-navy sm:text-[17px]">
                  {categoryName(c, lang)}
                </span>
                {c.count > 0 && (
                  <span className="-mt-1.5 text-xs text-muted">
                    {c.count} {t(lang, "designs")}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle title={t(lang, "shopByRange")} />
          <div className="grid grid-cols-3 gap-2 sm:max-w-3xl sm:gap-4">
            {RANGES.map((r, i) => (
              <Link
                key={r}
                href={href(lang, `/range/${RANGE_SLUG[r]}`)}
                className={
                  "flex flex-col items-center gap-1 rounded-2xl px-2 py-4 text-center shadow-sm ring-1 ring-gold/40 " +
                  (r === "heavy"
                    ? "bg-[linear-gradient(135deg,#071c40,#0a2a5e)] text-white"
                    : r === "medium"
                      ? "bg-[linear-gradient(135deg,#0e4c9f,#2a6cc4)] text-white"
                      : "bg-white text-navy")
                }
              >
                <span className="text-gold" aria-hidden="true">
                  {"◆".repeat(i + 1)}
                </span>
                <span className="font-heading text-lg font-bold sm:text-xl">{t(lang, r)}</span>
              </Link>
            ))}
          </div>
        </section>

        {data.popular.length > 0 && (
          <section>
            <SectionTitle title={t(lang, "mostPopular")} action={<ViewAll lang={lang} path="/popular" />} />
            <CardGrid>
              {data.popular.map((item) => (
                <DesignCard key={item.code} item={item} lang={lang} />
              ))}
            </CardGrid>
          </section>
        )}

        {data.offers.length > 0 && (
          <section id="offers" className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#fff6dc,#f3e2b0)] px-3 py-6 ring-1 ring-gold/40 sm:px-6 sm:py-8">
            <div className="pattern-stars absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative">
              <SectionTitle title={t(lang, "todaysOffers")} action={<ViewAll lang={lang} path="/offers" />} />
              <CardGrid>
                {data.offers.map((item) => (
                  <DesignCard key={item.code} item={item} lang={lang} showEnds />
                ))}
              </CardGrid>
            </div>
          </section>
        )}
      </div>
    </PageShell>
  );
}

function Hero({ lang, maxOffer }: { lang: Lang; maxOffer: number }) {
  return (
    <section className="relative overflow-hidden rounded-b-[32px] bg-[linear-gradient(135deg,#050f26,#0a2a5e_55%,#0e4c9f)] sm:mx-6 sm:mt-5 sm:rounded-[32px]">
      <div className="pattern-flower absolute inset-0 opacity-30" aria-hidden="true" />
      <Toran className="absolute inset-x-0 top-0" />
      <Mandala className="absolute -bottom-24 -right-24 h-80 w-80 animate-spin-slow opacity-50 sm:-right-16 sm:top-1/2 sm:h-[30rem] sm:w-[30rem] sm:-translate-y-1/2 lg:right-8" />

      <div className={"relative grid grid-cols-1 gap-6 px-5 pb-8 pt-12 sm:px-10 sm:pb-12 sm:pt-16 " + (maxOffer > 0 ? "lg:grid-cols-[1.4fr_1fr] lg:items-center" : "")}>
        <div className="flex min-w-0 flex-col gap-4">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">{t(lang, "heroEyebrow")}</span>
          <h1 className="animate-fade-up font-heading text-[34px] font-bold leading-[1.1] text-white sm:text-6xl">
            {t(lang, "heroTitleA")} <em className="text-gold-shine not-italic sm:italic">{t(lang, "heroTitleB")}</em>
          </h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-[#c9d6ec] sm:text-lg">{t(lang, "heroSub")}</p>
          <div className="max-w-xl">
            <SearchBox lang={lang} />
          </div>
        </div>

        {maxOffer > 0 && <OfferCard lang={lang} percent={maxOffer} />}
      </div>
    </section>
  );
}

function OfferCard({ lang, percent }: { lang: Lang; percent: number }) {
  return (
    <Link
      href={href(lang, "/offers")}
      className="relative flex min-w-0 flex-col items-center gap-2 overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#f6dc8c,#c9a227)] px-5 py-6 text-center text-navy-deep shadow-2xl shadow-black/30 ring-1 ring-white/40"
    >
      <div className="pattern-stars absolute inset-0 opacity-70" aria-hidden="true" />
      <span className="relative text-xs font-bold uppercase tracking-[0.18em]">{t(lang, "offerBanner")}</span>
      <OrnamentDivider className="relative" />
      <span className="relative font-heading text-5xl font-bold leading-none sm:text-6xl">{percent}%</span>
      <span className="relative text-[15px] font-semibold">
        {lang === "en" ? `${t(lang, "upTo")} ${percent}% ${t(lang, "offSelected")}` : `${percent}% ${t(lang, "offSelected")}`}
      </span>
      <span className="relative mt-1 rounded-full bg-navy px-5 py-2 text-sm font-bold text-white">{t(lang, "seeOffers")}</span>
    </Link>
  );
}

function ViewAll({ lang, path }: { lang: Lang; path: string }) {
  return (
    <Link href={href(lang, path)} className="inline-flex min-h-11 flex-none items-center text-sm font-bold text-gold-dark">
      {t(lang, "viewAll")} →
    </Link>
  );
}
