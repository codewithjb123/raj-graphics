export type DesignRange = "budget" | "medium" | "heavy";

export const RANGES: DesignRange[] = ["budget", "medium", "heavy"];

/**
 * Names shown to people. The database keeps budget / medium / heavy,
 * the website shows Basic / Regular / Premium.
 */
export const RANGE_LABEL: Record<DesignRange, string> = { budget: "Basic", medium: "Regular", heavy: "Premium" };

/** Page addresses: /range/basic, /range/regular, /range/premium */
export const RANGE_SLUG: Record<DesignRange, string> = { budget: "basic", medium: "regular", heavy: "premium" };

/** "premium" → "heavy". Old addresses (/range/heavy) keep working too. */
export function rangeFromSlug(slug: string): DesignRange | null {
  const found = RANGES.find((r) => RANGE_SLUG[r] === slug);
  if (found) return found;
  return RANGES.includes(slug as DesignRange) ? (slug as DesignRange) : null;
}

export interface Category {
  id: number;
  slug: string;
  name_en: string;
  name_gu: string;
  sort_order: number;
  is_pdf: boolean; // PDF Kankotri: digital designs, price per PDF, pages watermarked
}

export interface DesignPhoto {
  id: number;
  design_id: number;
  path: string;
  position: number; // 0 = main photo
}

export interface Design {
  id: number;
  code: string;
  name: string;
  category_id: number | null;
  range: DesignRange;
  price: number; // per card, ₹
  offer_percent: number | null;
  offer_ends: string | null; // YYYY-MM-DD
  min_qty: number;
  impressions: number | null; // printing impressions, e.g. 2, 3, 4 (optional)
  size: string;
  paper: string;
  ready_in_days: number | null;
  is_popular: boolean;
  is_trending: boolean;
  is_visible: boolean;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface DesignWithPhotos extends Design {
  design_photos: DesignPhoto[];
}
