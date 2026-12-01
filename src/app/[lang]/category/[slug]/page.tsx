import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories, getCategoryPage } from "@/lib/catalog";
import { categoryName, isLang, t } from "@/lib/i18n";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { BackHome, Loading, PageShell } from "@/components/site/PageShell";

type Params = Promise<{ lang: string; slug: string }>;

export async function generateStaticParams() {
  try {
    const cats = await getCategories();
    if (cats.length) return cats.map((c) => ({ slug: c.slug }));
  } catch {
    // database not reachable while building: pages are made on first visit instead
  }
  return [{ slug: "box-kankotri" }];
}

export default function CategoryPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: { params: Params }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const data = await getCategoryPage(slug);
  if (!data) notFound();

  return (
    <PageShell lang={lang}>
      <div className="flex flex-col gap-3 px-4 pt-3 sm:gap-4 sm:px-6 sm:pt-5">
        <BackHome lang={lang} />
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold sm:text-3xl">{categoryName(data.category, lang)}</h1>
          <span className="text-sm text-muted">
            {data.items.length} {t(lang, "designs")}
          </span>
        </div>
        <CatalogGrid items={data.items} lang={lang} />
      </div>
    </PageShell>
  );
}
