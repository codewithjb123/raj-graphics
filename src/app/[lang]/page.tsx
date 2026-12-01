import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getHomeData } from "@/lib/catalog";
import { categoryName, href, isLang, t, type Lang } from "@/lib/i18n";
import { RANGES } from "@/lib/types";
import { CardGrid, DesignCard } from "@/components/site/DesignCard";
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
    <PageShell lang={lang}>
      <div className="flex flex-col gap-8 px-4 pt-5 sm:px-6 sm:pt-8">
        <section className={"grid grid-cols-1 gap-4 " + (data.maxOffer > 0 ? "lg:grid-cols-2 lg:items-stretch" : "")}>
          <div className="flex min-w-0 flex-col justify-center gap-4">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-bold leading-tight sm:text-4xl">{t(lang, "heroTitle")}</h1>
              <p className="text-[15px] text-muted sm:text-lg">{t(lang, "heroSub")}</p>
            </div>
            <SearchBox lang={lang} />
          </div>
          {data.maxOffer > 0 && <OfferBanner lang={lang} percent={data.maxOffer} />}
        </section>

        <section>
          <SectionTitle title={t(lang, "kankotriTypes")} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {data.categories.map((c) => (
              <Link
                key={c.id}
                href={href(lang, `/category/${c.slug}`)}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white"
              >
                <div className="relative aspect-[4/3] bg-tile">
                  {c.photo ? (
                    <Image src={c.photo} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 200px" className="object-cover" />
                  ) : (
                    <span className="flex h-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-[#e3eef8] to-[#cfe1f3] px-2 text-center">
                      <span className="text-3xl font-bold text-brand/40" aria-hidden="true">
                        {categoryName(c, lang).charAt(0)}
                      </span>
                      <span className="text-[11px] font-semibold text-muted">{t(lang, "comingSoonShort")}</span>
                    </span>
                  )}
                </div>
                <span className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                  <span className="text-[15px] font-semibold leading-tight text-ink">{categoryName(c, lang)}</span>
                  {c.count > 0 && <span className="text-xs text-muted">{c.count}</span>}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle title={t(lang, "shopByRange")} />
          <div className="grid max-w-xl grid-cols-3 gap-2">
            {RANGES.map((r) => (
              <Link
                key={r}
                href={href(lang, `/range/${r}`)}
                className="flex min-h-12 items-center justify-center rounded-full border border-brand bg-white text-[15px] font-semibold text-brand"
              >
                {t(lang, r)}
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
          <section id="offers">
            <SectionTitle title={t(lang, "todaysOffers")} action={<ViewAll lang={lang} path="/offers" />} />
            <CardGrid>
              {data.offers.map((item) => (
                <DesignCard key={item.code} item={item} lang={lang} showEnds />
              ))}
            </CardGrid>
          </section>
        )}
      </div>
    </PageShell>
  );
}

function ViewAll({ lang, path }: { lang: Lang; path: string }) {
  return (
    <Link href={href(lang, path)} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand">
      {t(lang, "viewAll")} →
    </Link>
  );
}

function OfferBanner({ lang, percent }: { lang: Lang; percent: number }) {
  return (
    <Link
      href={href(lang, "/offers")}
      className="flex flex-col justify-center gap-2 rounded-2xl bg-brand bg-[radial-gradient(circle_at_85%_20%,#1aafdc55,transparent_45%)] p-5 text-white sm:p-8"
    >
      <span className="self-start rounded-full bg-accent px-3 py-0.5 text-xs font-bold uppercase text-ink">
        {t(lang, "offerBanner")}
      </span>
      <span className="text-2xl font-bold leading-tight sm:text-3xl">
        {lang === "en" ? `${t(lang, "upTo")} ${percent}% ${t(lang, "offSelected")}` : `${percent}% ${t(lang, "offSelected")}`}
      </span>
      <span className="text-sm font-semibold text-[#bfe6f5]">{t(lang, "seeOffers")}</span>
    </Link>
  );
}
