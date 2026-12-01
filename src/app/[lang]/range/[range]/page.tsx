import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getRangePage } from "@/lib/catalog";
import { isLang, t, type DictKey } from "@/lib/i18n";
import { RANGES, RANGE_SLUG, rangeFromSlug, type DesignRange } from "@/lib/types";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { PageHero } from "@/components/site/PageHero";
import { BackLink, Loading, PageShell } from "@/components/site/PageShell";

type Params = Promise<{ lang: string; range: string }>;

const SUB: Record<DesignRange, DictKey> = {
  budget: "rangeBudgetSub",
  medium: "rangeMediumSub",
  heavy: "rangeHeavySub",
};

export function generateStaticParams() {
  return RANGES.map((r) => ({ range: RANGE_SLUG[r] }));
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
  const r = rangeFromSlug(range);
  if (!isLang(lang) || !r) notFound();
  const items = await getRangePage(r);

  return (
    <PageShell lang={lang} theme="range">
      <PageHero
        variant={r}
        eyebrow={t(lang, "shopByRange")}
        title={t(lang, r)}
        subtitle={t(lang, SUB[r])}
        right={`${items.length} ${t(lang, "designs")}`}
      />
      <div className="flex flex-col gap-4 px-4 pt-4 sm:px-6">
        <BackLink lang={lang} />
        <CatalogGrid items={items} lang={lang} rangeFilter={false} />
      </div>
    </PageShell>
  );
}
