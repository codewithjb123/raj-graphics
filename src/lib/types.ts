export type DesignRange = "budget" | "medium" | "heavy";

export const RANGES: DesignRange[] = ["budget", "medium", "heavy"];

export interface Category {
  id: number;
  slug: string;
  name_en: string;
  name_gu: string;
  sort_order: number;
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
