import { NextRequest, NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { createHash } from "node:crypto";

/**
 * Link-health monitoring (NOT price/availability scraping).
 *
 * For each saved listing URL we record only the HTTP status + a content hash to
 * detect dead links (404/410 → mark dead_link + notify) or that the page
 * changed (hash differs → flag "listing changed, re-verify"). Polling interval
 * is a group setting (default 12h); schedule this route with Vercel Cron or a
 * Supabase scheduled function — see STATUS.md.
 *
 * Requires real Supabase (service role). In local demo mode the in-app
 * "Run link check" button simulates this against the seed store.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function checkUrl(url: string) {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "OasisLinkHealth/1.0" },
    });
    clearTimeout(t);
    const body = res.ok ? (await res.text()).slice(0, 200_000) : "";
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 32);
    return { status: res.status, hash };
  } catch {
    return { status: 0, hash: "" };
  }
}

export async function GET(req: NextRequest) {
  // Auth: shared secret so only your scheduler can trigger it.
  const secret = process.env.CRON_SECRET;
  const provided =
    req.headers.get("authorization")?.replace("Bearer ", "") ??
    req.nextUrl.searchParams.get("secret");
  if (secret && provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({
      ok: false,
      mode: "demo",
      message:
        "No Supabase service role configured. In local demo mode, use the in-app 'Run link check' button instead.",
    });
  }

  const { data: listings, error } = await supabase
    .from("listings")
    .select("id, url, status, content_hash:notes")
    .not("url", "eq", "");
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  let dead = 0;
  let changed = 0;
  for (const l of listings ?? []) {
    if (!l.url) continue;
    const { status, hash } = await checkUrl(l.url);

    // last known hash
    const { data: prev } = await supabase
      .from("listing_checks")
      .select("content_hash")
      .eq("listing_id", l.id)
      .order("checked_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const didChange = Boolean(prev?.content_hash && hash && prev.content_hash !== hash);

    await supabase.from("listing_checks").insert({
      listing_id: l.id,
      http_status: status,
      content_hash: hash,
      changed: didChange,
    });

    if (status === 404 || status === 410) {
      dead++;
      await supabase.from("listings").update({ status: "dead_link" }).eq("id", l.id);
      await supabase.from("notifications").insert({
        group_id: (l as any).group_id,
        type: "dead_link",
        payload: { listingId: l.id, http_status: status },
      });
    } else if (didChange) {
      changed++;
      await supabase.from("notifications").insert({
        group_id: (l as any).group_id,
        type: "listing_changed",
        payload: { listingId: l.id },
      });
    }
  }

  return NextResponse.json({
    ok: true,
    checked: listings?.length ?? 0,
    dead,
    changed,
  });
}
