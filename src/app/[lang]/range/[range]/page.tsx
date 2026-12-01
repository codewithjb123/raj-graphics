import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getRangePage } from "@/lib/catalog";
import { isLang, t } from "@/lib/i18n";
import { RANGES, type DesignRange } from "@/lib/types";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { BackHome, Loading, PageShell } from "@/components/site/PageShell";

type Params = Promise<{ lang: string; range: string }>;

export function generateStaticParams() {
  return RANGES.map((range) => ({ range }));
}

export default function RangePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <RangeContent params={params} />
    </Suspense>
  );
}

async function RangeContent({ params }: { params: Params }) {
  const { lang, range } = await params;
  if (!isLang(lang) || !RANGES.includes(range as DesignRange)) notFound();
  const items = await getRangePage(range as DesignRange);

  return (
    <PageShell lang={lang}>
      <div className="flex flex-col gap-3 px-4 pt-3 sm:gap-4 sm:px-6 sm:pt-5">
        <BackHome lang={lang} />
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold sm:text-3xl">{t(lang, range as DesignRange)}</h1>
          <span className="text-sm text-muted">
            {items.length} {t(lang, "designs")}
          </span>
        </div>
        <CatalogGrid items={items} lang={lang} rangeFilter={false} />
      </div>
    </PageShell>
  );
}
