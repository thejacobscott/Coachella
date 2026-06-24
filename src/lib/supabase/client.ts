"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "./env";

/**
 * Browser Supabase client. Returns null when no keys are configured (local
 * demo mode), so callers can fall back to the zustand seed store.
 */
export function getBrowserSupabase() {
  if (!hasSupabase()) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
