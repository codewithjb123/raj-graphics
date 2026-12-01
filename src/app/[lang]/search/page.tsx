import { Suspense } from "react";
import { notFound } from "next/navigation";
import { searchDesigns } from "@/lib/catalog";
import { isLang, t } from "@/lib/i18n";
import { CardGrid, DesignCard } from "@/components/site/DesignCard";
import { BackHome, Loading, PageShell } from "@/components/site/PageShell";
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
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 60);
  const items = await searchDesigns(q);

  return (
    <PageShell lang={lang}>
      <div className="flex flex-col gap-4 px-4 pt-3 sm:px-6 sm:pt-5"><div className="flex max-w-2xl flex-col gap-4">
        <BackHome lang={lang} />
        <SearchBox key={q} lang={lang} initial={q} />
        </div>
        {q && (
          <h1 className="text-lg font-bold">
            {t(lang, "resultsFor")} “{q}” <span className="font-normal text-muted">({items.length})</span>
          </h1>
        )}
        {q && items.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-center text-muted">{t(lang, "noResults")}</p>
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
