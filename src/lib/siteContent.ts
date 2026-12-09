import fs from "fs/promises";
import path from "path";
import { cache } from "react";
import { supabaseAdmin } from "./supabaseAdmin";
import { DEFAULT_SITE, sanitizeSite, type SiteContent } from "./siteDefaults";

/**
 * Admin-editable storefront media (banners, posters, videos, category tiles,
 * reviews) — one JSON document.
 *  • Supabase Storage when SUPABASE_SERVICE_ROLE_KEY is set (production): each
 *    save writes a new `site-config/content-<timestamp>.json` in the existing
 *    public bucket, and the newest one is live. Nothing to set up, a new file
 *    name per save means no CDN ever serves a stale copy, and the last few
 *    versions stay around as a safety net.
 *  • Local JSON file (src/data/site-content.json) otherwise (dev)
 * DEFAULT_SITE (the theme's own artwork) is used until the admin saves a change,
 * and whenever the store can't be read — the storefront never goes blank.
 */
const BUCKET = "product-images";
const DIR = "site-config";
const KEEP_VERSIONS = 10;
const VERSION_FILE = /^content-\d{13}\.json$/;
const FILE = path.join(process.cwd(), "src", "data", "site-content.json");
const hasDb = () => !!process.env.SUPABASE_SERVICE_ROLE_KEY;

// Saved versions, newest first (13-digit timestamps sort as text).
async function listVersions(): Promise<string[]> {
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKET)
    .list(DIR, { limit: 200, sortBy: { column: "name", order: "desc" } });
  if (error) throw new Error(error.message);
  return (data ?? [])
    .map((f) => f.name)
    .filter((n) => VERSION_FILE.test(n))
    .sort()
    .reverse();
}

async function read(): Promise<SiteContent> {
  if (hasDb()) {
    try {
      const [latest] = await listVersions();
      if (!latest) return DEFAULT_SITE;
      const { data, error } = await supabaseAdmin.storage.from(BUCKET).download(`${DIR}/${latest}`);
      if (error || !data) throw new Error(error?.message || "empty file");
      return sanitizeSite(JSON.parse(await data.text()));
    } catch (err: any) {
      console.warn(`[site] Could not read saved storefront media (${err?.message}) — using theme defaults.`);
      return DEFAULT_SITE;
    }
  }
  try {
    return sanitizeSite(JSON.parse(await fs.readFile(FILE, "utf-8")));
  } catch {
    return DEFAULT_SITE;
  }
}

// Deduped per request: the layout and the page both ask for it.
export const getSiteContent = cache(read);

export async function saveSiteContent(input: unknown): Promise<SiteContent> {
  const content = sanitizeSite(input);
  const json = JSON.stringify(content, null, 2);

  if (hasDb()) {
    const store = supabaseAdmin.storage.from(BUCKET);
    const { error } = await store.upload(`${DIR}/content-${Date.now()}.json`, Buffer.from(json, "utf-8"), {
      contentType: "application/json",
      cacheControl: "60",
      upsert: false,
    });
    if (error) throw new Error(`Could not save to storage: ${error.message}`);

    // Keep the last few versions; older ones are just clutter.
    try {
      const old = (await listVersions()).slice(KEEP_VERSIONS);
      if (old.length) await store.remove(old.map((n) => `${DIR}/${n}`));
    } catch (err: any) {
      console.warn(`[site] Could not prune old versions (${err?.message}).`);
    }
    return content;
  }

  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, json, "utf-8");
  return content;
}
