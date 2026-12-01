import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories, getCategoryPage } from "@/lib/catalog";
import { categoryName, isLang, t } from "@/lib/i18n";
import { CatalogGrid } from "@/components/site/CatalogGrid";
import { PageHero } from "@/components/site/PageHero";
import { BackLink, Loading, PageShell } from "@/components/site/PageShell";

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
    <PageShell lang={lang} theme="category">
      <PageHero
        variant="category"
        eyebrow={t(lang, "kankotriTypes")}
        title={categoryName(data.category, lang)}
        subtitle={t(lang, "categorySub")}
        right={`${data.items.length} ${t(lang, "designs")}`}
      />
      <div className="flex flex-col gap-4 px-4 pt-4 sm:px-6">
        <BackLink lang={lang} />
        <CatalogGrid items={data.items} lang={lang} />
      </div>
    </PageShell>
  );
}
