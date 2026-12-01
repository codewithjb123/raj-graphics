import { Suspense } from "react";
import { notFound } from "next/navigation";
import { searchDesigns } from "@/lib/catalog";
import { isLang, t } from "@/lib/i18n";
import { CardGrid, DesignCard } from "@/components/site/DesignCard";
import { PageHero } from "@/components/site/PageHero";
import { BackLink, Loading, PageShell } from "@/components/site/PageShell";
import { SearchBox } from "@/components/site/SearchBox";

type Params = Promise<{ lang: string }>;
type Search = Promise<{ q?: string | string[] }>;

export default function SearchPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  return (
    <Suspense fallback={<Loading />}>
      <SearchContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchContent({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : (raw ?? "")).slice(0, 60);
  const items = await searchDesigns(q);

  return (
    <PageShell lang={lang} theme="search">
      <PageHero variant="search" title={t(lang, "searchTitle")} subtitle={t(lang, "searchSub")}>
        <SearchBox key={q} lang={lang} initial={q} />
      </PageHero>
      <div className="flex flex-col gap-4 px-4 pt-4 sm:px-6">
        <BackLink lang={lang} />
        {q && (
          <h2 className="font-heading text-xl font-bold text-navy sm:text-2xl">
            {t(lang, "resultsFor")} “{q}” <span className="font-sans text-base font-normal text-muted">({items.length})</span>
          </h2>
        )}
        {q && items.length === 0 ? (
          <p className="rounded-2xl bg-white/80 p-8 text-center text-muted ring-1 ring-gold/25">{t(lang, "noResults")}</p>
        ) : (
          <CardGrid>
            {items.map((item) => (
              <DesignCard key={item.code} item={item} lang={lang} />
            ))}
          </CardGrid>
        )}
      </div>
    </PageShell>
  );
}
