import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured, photoUrl } from "@/lib/supabase/env";
import { finalPrice, isOfferActive, todayIST } from "@/lib/pricing";
import type { Category, DesignRange } from "@/lib/types";

/**
 * Data for the customer pages. Results are cached and shared by all visitors
 * (tag "catalog"); the admin panel clears the cache after every change, and
 * it also refreshes by itself every hour so offers end on time.
 */

export const CATALOG_TAG = "catalog";

/** Error with Supabase's extra details (the real reason a request failed). */
function dbError(error: { message: string; details?: string | null; hint?: string | null }): Error {
  const extra = [error.details, error.hint].filter(Boolean).join(" | ");
  return new Error(extra ? `${error.message} — ${extra}` : error.message);
}

export interface CardItem {
  code: string;
  name: string;
  category: Pick<Category, "slug" | "name_en" | "name_gu"> | null;
  range: DesignRange;
  price: number; // original price per card (rounded)
  final: number; // price after offer
  offer: { percent: number; ends: string | null } | null;
  minQty: number;
  impressions: number | null;
  popular: boolean;
  trending: boolean;
  mainPhoto: string | null;
  photoCount: number;
  isPdf: boolean; // PDF Kankotri: digital design, price per PDF, photos are watermarked pages
}

export interface DesignDetail extends CardItem {
  photos: string[];
  size: string;
  paper: string;
  readyInDays: number | null;
}

const SELECT =
  "code,name,range,price,offer_percent,offer_ends,min_qty,impressions,is_popular,is_trending,size,paper,ready_in_days," +
  "categories(slug,name_en,name_gu,is_pdf),design_photos(path,position)";

interface RawDesign {
  code: string;
  name: string;
  range: DesignRange;
  price: number | string;
  offer_percent: number | null;
  offer_ends: string | null;
  min_qty: number;
  impressions: number | null;
  is_popular: boolean;
  is_trending: boolean;
  size: string;
  paper: string;
  ready_in_days: number | null;
  categories: Pick<Category, "slug" | "name_en" | "name_gu" | "is_pdf"> | null;
  design_photos: { path: string; position: number }[];
}

function toDetail(d: RawDesign): DesignDetail {
  const photos = [...(d.design_photos ?? [])].sort((a, b) => a.position - b.position).map((p) => photoUrl(p.path));
  const priced = { price: Number(d.price), offer_percent: d.offer_percent, offer_ends: d.offer_ends };
  return {
    code: d.code,
    name: d.name,
    category: d.categories ? { slug: d.categories.slug, name_en: d.categories.name_en, name_gu: d.categories.name_gu } : null,
    range: d.range,
    price: Math.round(Number(d.price)),
    final: finalPrice(priced),
    offer: isOfferActive(priced) ? { percent: d.offer_percent as number, ends: d.offer_ends } : null,
    minQty: d.min_qty,
    impressions: d.impressions ?? null,
    popular: d.is_popular,
    trending: d.is_trending,
    mainPhoto: photos[0] ?? null,
    photoCount: photos.length,
    isPdf: d.categories?.is_pdf ?? false,
    photos,
    size: d.size,
    paper: d.paper,
    readyInDays: d.ready_in_days,
  };
}

/** Cards only need the main photo, so drop the rest to keep pages light. */
function toCard(d: RawDesign): CardItem {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { photos, size, paper, readyInDays, ...card } = toDetail(d);
  return card;
}

function visibleDesigns() {
  return createPublicClient().from("designs").select(SELECT).eq("is_visible", true);
}
type DesignQuery = ReturnType<typeof visibleDesigns>;

/** Supabase returns at most 1000 rows per request, so fetch in pages. */
async function fetchAll(build: (q: DesignQuery) => DesignQuery): Promise<RawDesign[]> {
  const out: RawDesign[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const q = build(visibleDesigns());
    const { data, error } = await q
      .order("is_popular", { ascending: false })
      .order("views", { ascending: false })
      .order("created_at", { ascending: false })
      .range(from, from + size - 1);
    if (error) throw dbError(error);
    out.push(...((data ?? []) as unknown as RawDesign[]));
    if (!data || data.length < size) break;
  }
  return out;
}

function activeOfferFilter(q: DesignQuery): DesignQuery {
  return q.not("offer_percent", "is", null).or(`offer_ends.is.null,offer_ends.gte.${todayIST()}`);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient().from("categories").select("*").order("sort_order").order("id");
  if (error) throw dbError(error);
  return (data ?? []) as Category[];
}

export interface HomeData {
  categories: (Category & { photo: string | null; count: number })[];
  popular: CardItem[];
  offers: CardItem[];
  maxOffer: number;
}

export async function getHomeData(): Promise<HomeData> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return { categories: [], popular: [], offers: [], maxOffer: 0 };

  const supabase = createPublicClient();
  const [categories, popularRes, offers, tilesRes] = await Promise.all([
    getCategories(),
    supabase
      .from("designs")
      .select(SELECT)
      .eq("is_visible", true)
      .eq("is_popular", true)
      .order("views", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(8),
    fetchAll(activeOfferFilter),
    // One photo + a count per category for the category tiles
    supabase
      .from("designs")
      .select("category_id,is_popular,design_photos(path,position)")
      .eq("is_visible", true)
      .order("is_popular", { ascending: false })
      .order("views", { ascending: false })
      .limit(5000),
  ]);
  if (popularRes.error) throw dbError(popularRes.error);
  if (tilesRes.error) throw dbError(tilesRes.error);

  const photoFor = new Map<number, string>();
  const countFor = new Map<number, number>();
  for (const row of (tilesRes.data ?? []) as { category_id: number | null; design_photos: { path: string; position: number }[] }[]) {
    if (row.category_id === null) continue;
    countFor.set(row.category_id, (countFor.get(row.category_id) ?? 0) + 1);
    if (!photoFor.has(row.category_id) && row.design_photos?.length) {
      const main = [...row.design_photos].sort((a, b) => a.position - b.position)[0];
      photoFor.set(row.category_id, photoUrl(main.path));
    }
  }

  const offerCards = offers.map(toCard).filter((c) => c.offer);
  return {
    categories: categories.map((c) => ({ ...c, photo: photoFor.get(c.id) ?? null, count: countFor.get(c.id) ?? 0 })),
    popular: ((popularRes.data ?? []) as unknown as RawDesign[]).map(toCard),
    offers: offerCards.slice(0, 8),
    maxOffer: offerCards.reduce((m, c) => Math.max(m, c.offer?.percent ?? 0), 0),
  };
}

export async function getCategoryPage(slug: string): Promise<{ category: Category; items: CardItem[] } | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return null;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return null;
  const rows = await fetchAll((q) => q.eq("category_id", category.id));
  return { category, items: rows.map(toCard) };
}

export async function getRangePage(range: DesignRange): Promise<CardItem[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return [];
  return (await fetchAll((q) => q.eq("range", range))).map(toCard);
}

export async function getOffersPage(): Promise<CardItem[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return [];
  return (await fetchAll(activeOfferFilter)).map(toCard).filter((c) => c.offer);
}

export async function getPopularPage(): Promise<CardItem[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return [];
  return (await fetchAll((q) => q.or("is_popular.eq.true,is_trending.eq.true"))).map(toCard);
}

export async function getDesign(code: string): Promise<{ design: DesignDetail; similar: CardItem[] } | null> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured()) return null;
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("designs")
    .select(SELECT + ",category_id")
    .eq("is_visible", true)
    .ilike("code", code.replace(/[%_]/g, ""))
    .maybeSingle();
  if (error) throw dbError(error);
  if (!data) return null;
  const raw = data as unknown as RawDesign & { category_id: number | null };

  let similar: CardItem[] = [];
  if (raw.category_id !== null) {
    const res = await supabase
      .from("designs")
      .select(SELECT)
      .eq("is_visible", true)
      .eq("category_id", raw.category_id)
      .eq("range", raw.range)
      .neq("code", raw.code)
      .order("is_popular", { ascending: false })
      .order("views", { ascending: false })
      .limit(4);
    similar = ((res.data ?? []) as unknown as RawDesign[]).map(toCard);
  }
  return { design: toDetail(raw), similar };
}

/** A few codes to prepare in advance when the site is built. */
export async function getPrebuildCodes(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data } = await createPublicClient()
      .from("designs")
      .select("code")
      .eq("is_visible", true)
      .eq("is_popular", true)
      .limit(20);
    return (data ?? []).map((d) => d.code as string);
  } catch {
    return [];
  }
}

/** Search is not cached: every search is different. */
export async function searchDesigns(text: string): Promise<CardItem[]> {
  if (!isSupabaseConfigured()) return [];
  const q = text.trim().replace(/[,()%_]/g, "").slice(0, 60);
  if (!q) return [];
  const { data, error } = await createPublicClient()
    .from("designs")
    .select(SELECT)
    .eq("is_visible", true)
    .or(`code.ilike.%${q}%,name.ilike.%${q}%`)
    .order("is_popular", { ascending: false })
    .limit(60);
  if (error) throw dbError(error);
  return ((data ?? []) as unknown as RawDesign[]).map(toCard);
}
