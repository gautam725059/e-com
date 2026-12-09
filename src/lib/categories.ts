import type { Product } from "@/types";
import { slugify, type SiteCategory } from "./siteDefaults";

// Every category a shopper can browse: the admin's storefront tiles first,
// then any category that only exists on products.
export function allCategoryNames(site: SiteCategory[], catalog: Product[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of [...site.map((c) => c.name), ...catalog.map((p) => p.cat)]) {
    const slug = slugify(name || "");
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push(name);
  }
  return out;
}

export const categoryNameFromSlug = (slug: string, names: string[]) =>
  names.find((n) => slugify(n) === slug);
