"use server";

import { updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CATALOG_TAG } from "@/lib/catalog";

/**
 * Called by the admin panel after any change, so customers see new prices,
 * photos and offers straight away instead of waiting for the hourly refresh.
 */
export async function refreshCatalog(): Promise<void> {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) return; // only the shop admin may clear the cache
  updateTag(CATALOG_TAG);
}
