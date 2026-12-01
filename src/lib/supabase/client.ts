"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Supabase client for browser components (admin panel uploads, etc.). */
export function createClient() {
  return createBrowserClient(supabaseUrl(), supabaseKey());
}
