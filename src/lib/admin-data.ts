"use client";

import { createClient } from "@/lib/supabase/client";

/** Deletes a design, its photo rows and its photo files in storage. */
export async function deleteDesign(id: number): Promise<void> {
  const supabase = createClient();
  const { data: photos, error: readErr } = await supabase.from("design_photos").select("path").eq("design_id", id);
  if (readErr) throw readErr;

  const paths = (photos ?? []).map((p) => p.path as string);
  if (paths.length) {
    const { error: storageErr } = await supabase.storage.from("designs").remove(paths);
    if (storageErr) throw storageErr;
  }
  const { error } = await supabase.from("designs").delete().eq("id", id);
  if (error) throw error;
}

/** Turns a Supabase/Postgres error into a sentence for the shop owner. */
export function friendlyError(err: unknown): string {
  const e = err as { code?: string; message?: string } | null;
  if (e?.code === "23505") return "This already exists. Please use a different code or name.";
  if (e?.code === "42501") return "Permission denied. Are you logged in as admin?";
  return e?.message || "Something went wrong. Please try again.";
}
