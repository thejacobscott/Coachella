import { NextRequest, NextResponse } from "next/server";

/**
 * Best-effort metadata enrichment.
 *
 * Fetches the public OpenGraph/meta tags of a pasted listing URL to PRE-FILL
 * the add form (title, image, price if present in metadata). This is NOT
 * scraping availability/pricing data — it reads only the page's own public
 * <meta> tags, exactly what a link-preview unfurl does. If the fetch is blocked
 * or returns nothing, we return empty fields for manual entry. We never
 * fabricate data.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function detectSource(url: string): "airbnb" | "vrbo" | "other" {
  const u = url.toLowerCase();
  if (u.includes("airbnb.")) return "airbnb";
  if (u.includes("vrbo.") || u.includes("homeaway.")) return "vrbo";
  return "other";
}

function metaContent(html: string, names: string[]): string | null {
  for (const name of names) {
    // property="og:title" content="..."  (either attribute order)
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']+)["']`,
      "i"
    );
    const re2 = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${name}["']`,
      "i"
    );
    const m = html.match(re) || html.match(re2);
    if (m?.[1]) return decodeEntities(m[1]).trim();
  }
  return null;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

export async function POST(req: NextRequest) {
  let url = "";
  try {
    ({ url } = await req.json());
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const source = detectSource(url || "");
  const empty = {
    source,
    title: "",
    image: null as string | null,
    price: null as number | null,
    enriched: false,
    note: "",
  };

  if (!url || !/^https?:\/\//i.test(url)) {
    return NextResponse.json({ ...empty, note: "Enter a valid http(s) URL." });
  }

  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; OasisLinkPreview/1.0; +link-unfurl)",
        Accept: "text/html",
      },
    });
    clearTimeout(t);

    if (!res.ok) {
      return NextResponse.json({
        ...empty,
        note: `Page returned ${res.status} — enter details manually.`,
      });
    }

    const html = (await res.text()).slice(0, 500_000);
    const title =
      metaContent(html, ["og:title", "twitter:title"]) ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ||
      "";
    const image = metaContent(html, ["og:image", "twitter:image"]);
    const priceStr = metaContent(html, [
      "product:price:amount",
      "og:price:amount",
    ]);
    const price = priceStr ? Number(priceStr.replace(/[^0-9.]/g, "")) : null;

    return NextResponse.json({
      source,
      title: decodeEntities(title),
      image,
      price: Number.isFinite(price as number) ? price : null,
      enriched: Boolean(title || image),
      note: title || image
        ? "Pre-filled from the page's public metadata — verify everything."
        : "No metadata found — enter details manually.",
    });
  } catch (e) {
    return NextResponse.json({
      ...empty,
      note: "Couldn't reach the page (blocked or offline) — enter manually.",
    });
  }
}
