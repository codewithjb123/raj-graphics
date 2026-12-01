import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPopularPage } from "@/lib/catalog";
import { isLang, t } from "@/lib/i18n";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { PageHero } from "@/components/site/PageHero";
import { BackLink, Loading, PageShell } from "@/components/site/PageShell";

type Params = Promise<{ lang: string }>;

export default function PopularPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <PopularContent params={params} />
    </Suspense>
  );
}

async function PopularContent({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const items = await getPopularPage();

  return (
    <PageShell lang={lang} theme="popular">
      <PageHero
        variant="popular"
        eyebrow={t(lang, "trending")}
        title={t(lang, "allPopular")}
        subtitle={t(lang, "popularSub")}
        right={`${items.length} ${t(lang, "designs")}`}
      />
      <div className="flex flex-col gap-4 px-4 pt-4 sm:px-6">
        <BackLink lang={lang} />
        <CatalogGrid items={items} lang={lang} />
      </div>
    </PageShell>
  );
}
