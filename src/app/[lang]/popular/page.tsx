import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPopularPage } from "@/lib/catalog";
import { isLang, t } from "@/lib/i18n";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { BackHome, Loading, PageShell } from "@/components/site/PageShell";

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
    <PageShell lang={lang}>
      <div className="flex flex-col gap-3 px-4 pt-3 sm:gap-4 sm:px-6 sm:pt-5">
        <BackHome lang={lang} />
        <h1 className="text-2xl font-bold sm:text-3xl">{t(lang, "allPopular")}</h1>
        <CatalogGrid items={items} lang={lang} />
      </div>
    </PageShell>
  );
}
