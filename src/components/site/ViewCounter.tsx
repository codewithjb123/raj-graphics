"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/** Counts one view per design per visit (used for "most popular" ordering). */
export function ViewCounter({ code }: { code: string }) {
  useEffect(() => {
    const key = `viewed:${code}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // private mode: still count
    }
    createClient().rpc("increment_design_views", { design_code: code }).then(() => {});
  }, [code]);
  return null;
}
