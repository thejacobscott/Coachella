import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "./env";

/**
 * Server Supabase client (RLS-scoped to the signed-in user via cookies).
 * Returns null in local demo mode.
 */
export function getServerSupabase() {
  if (!hasSupabase()) return null;
  const cookieStore = cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options as never)
          );
        } catch {
          // Called from a Server Component — safe to ignore; middleware
          // refreshes the session.
        }
      },
    },
  });
}

/**
 * Service-role client for trusted server jobs (the link-checker cron). Bypasses
 * RLS — never expose to the browser. Returns null if not configured.
 */
export function getServiceSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!hasSupabase() || !key) return null;
  // Imported lazily to keep the service key out of any client bundle.
  const { createClient } = require("@supabase/supabase-js");
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false },
  });
}
