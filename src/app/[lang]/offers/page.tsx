import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOffersPage } from "@/lib/catalog";
import { isLang, t } from "@/lib/i18n";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { PageHero } from "@/components/site/PageHero";
import { BackLink, Loading, PageShell } from "@/components/site/PageShell";

type Params = Promise<{ lang: string }>;

export default function OffersPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <OffersContent params={params} />
    </Suspense>
  );
}

async function OffersContent({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const items = await getOffersPage();

  return (
    <PageShell lang={lang} theme="offers">
      <PageHero
        variant="offers"
        eyebrow={t(lang, "offerBanner")}
        title={t(lang, "todaysOffers")}
        subtitle={t(lang, "offersSub")}
        right={`${items.length} ${t(lang, "designs")}`}
      />
      <div className="flex flex-col gap-4 px-4 pt-4 sm:px-6">
        <BackLink lang={lang} />
        <CatalogGrid items={items} lang={lang} showEnds />
      </div>
    </PageShell>
  );
}
