// Storefront media + copy that the admin can change from /admin → "Banners & Media".
// This file is client-safe (no server imports): types, defaults and the
// sanitiser shared by the storefront, the admin UI and the API.

export interface SiteCategory {
  name: string;
  img: string;
  link: string; // optional override — empty means /category/<slug-of-name>
}
export interface SiteBanner {
  img: string;
  link: string;
}
export interface SiteReel {
  poster: string;
  video: string; // MP4 / WebM url — empty shows the poster only
  link: string;
}
export interface SiteReview {
  name: string;
  text: string;
  rating: number;
}

export interface SiteContent {
  strip: { show: boolean; img: string; link: string };
  hero: { img: string; imgMobile: string; title: string; subtitle: string; link: string };
  categories: SiteCategory[];
  promos: SiteBanner[];
  compare: { before: string; after: string };
  reels: SiteReel[];
  lifestyle: SiteBanner[];
  reviews: SiteReview[];
}

export const DEFAULT_SITE: SiteContent = {
  strip: { show: true, img: "/theme/sale-strip.webp", link: "/products" },
  hero: {
    img: "/theme/hero.webp",
    imgMobile: "",
    title: "Where every kitchen tool finds its place",
    subtitle: "Make every cooking moment better with practical tools and clever kitchen storage.",
    link: "/products",
  },
  categories: [
    { name: "Adhesive Hooks", img: "/theme/cat-hooks.webp", link: "" },
    { name: "Hair Accessories", img: "/theme/cat-hair.webp", link: "/products" },
    { name: "Bathroom Accessories", img: "/theme/cat-bathroom.webp", link: "" },
    { name: "Kitchen Accessories", img: "/theme/cat-kitchen.webp", link: "" },
    { name: "Keychain", img: "/theme/cat-keychain.webp", link: "" },
    { name: "Party Supplies", img: "/theme/cat-party.webp", link: "" },
  ],
  promos: [
    { img: "/theme/promo-1.webp", link: "/products" },
    { img: "/theme/promo-2.webp", link: "/products" },
    { img: "/theme/promo-3.webp", link: "/products" },
  ],
  compare: { before: "/theme/compare-before.webp", after: "/theme/compare-after.webp" },
  reels: [
    { poster: "/theme/reel-1.webp", video: "", link: "" },
    { poster: "/theme/reel-2.webp", video: "", link: "" },
    { poster: "/theme/reel-3.webp", video: "", link: "" },
    { poster: "/theme/reel-4.webp", video: "", link: "" },
  ],
  lifestyle: [
    { img: "/theme/life-1.webp", link: "/products" },
    { img: "/theme/life-2.webp", link: "/products" },
    { img: "/theme/life-3.webp", link: "/products" },
    { img: "/theme/life-4.webp", link: "/products" },
  ],
  reviews: [
    { name: "Rahul Verma", rating: 5, text: "Good quality product at a reasonable price. I wasn't sure what to expect when ordering, but I'm genuinely satisfied. It's useful, looks nice, and does exactly what I needed. Happy with this purchase!" },
    { name: "Priya Sharma", rating: 5, text: "Really happy with my purchase! The quality is better than I expected, and everything looks just like the pictures. It was packed nicely and arrived in perfect condition. Definitely worth the money!" },
    { name: "Rohan Malhotra", rating: 5, text: "Great experience overall. The product arrived safely and the quality is quite impressive. It's practical and looks exactly like the photos. I've already recommended it to my friends. Worth buying!" },
    { name: "Pooja Singh", rating: 5, text: "I ordered this after seeing it online and I'm glad I did. It's simple, useful, and the quality is really good for the price. Been using it regularly and it's working perfectly. Loved it!" },
    { name: "Sneha Patel", rating: 5, text: "Such a lovely purchase! The quality is really nice and the finishing is neat. I've been using it for a few days now and I'm quite happy with it. My mom liked it too. Would definitely recommend!" },
  ],
};

export const SITE_LIMITS = { categories: 12, promos: 6, reels: 8, lifestyle: 8, reviews: 12 };

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const categoryHref = (c: { name: string; link?: string }) =>
  c.link?.trim() || `/category/${slugify(c.name)}`;

// ── Sanitiser ────────────────────────────────────────────────────────────
// Everything the admin saves passes through here, and so does everything read
// back from storage, so the storefront can trust the shape it gets.

const str = (v: unknown, max = 600) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Media may be a site-relative path or an https URL — nothing else
// (blocks javascript:, data: and friends).
const media = (v: unknown) => {
  const s = str(v, 1000);
  return /^\/(?!\/)/.test(s) || /^https:\/\//i.test(s) ? s : "";
};

// Links may be site-relative, https, or a mailto/tel/WhatsApp-style https link.
const link = (v: unknown) => {
  const s = str(v, 500);
  return /^\/(?!\/)/.test(s) || /^https:\/\//i.test(s) || /^(mailto|tel):/i.test(s) ? s : "";
};

const list = <T,>(v: unknown, max: number, map: (x: any) => T | null): T[] =>
  (Array.isArray(v) ? v : [])
    .slice(0, max)
    .map((x) => (x && typeof x === "object" ? map(x) : null))
    .filter((x): x is T => x !== null);

export function sanitizeSite(input: unknown): SiteContent {
  const d = DEFAULT_SITE;
  const o: any = input && typeof input === "object" ? input : {};
  const has = (k: string) => o[k] !== undefined && o[k] !== null;

  return {
    strip: has("strip")
      ? { show: o.strip.show !== false, img: media(o.strip.img), link: link(o.strip.link) }
      : d.strip,
    hero: has("hero")
      ? {
          img: media(o.hero.img) || d.hero.img,
          imgMobile: media(o.hero.imgMobile),
          title: str(o.hero.title, 120),
          subtitle: str(o.hero.subtitle, 240),
          link: link(o.hero.link),
        }
      : d.hero,
    categories: has("categories")
      ? list(o.categories, SITE_LIMITS.categories, (c) => {
          const name = str(c.name, 60);
          return name ? { name, img: media(c.img), link: link(c.link) } : null;
        })
      : d.categories,
    promos: has("promos")
      ? list(o.promos, SITE_LIMITS.promos, (b) => {
          const img = media(b.img);
          return img ? { img, link: link(b.link) } : null;
        })
      : d.promos,
    compare: has("compare")
      ? { before: media(o.compare.before), after: media(o.compare.after) }
      : d.compare,
    reels: has("reels")
      ? list(o.reels, SITE_LIMITS.reels, (r) => {
          const poster = media(r.poster);
          const video = media(r.video);
          return poster || video ? { poster, video, link: link(r.link) } : null;
        })
      : d.reels,
    lifestyle: has("lifestyle")
      ? list(o.lifestyle, SITE_LIMITS.lifestyle, (b) => {
          const img = media(b.img);
          return img ? { img, link: link(b.link) } : null;
        })
      : d.lifestyle,
    reviews: has("reviews")
      ? list(o.reviews, SITE_LIMITS.reviews, (r) => {
          const text = str(r.text, 400);
          const name = str(r.name, 60);
          const rating = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
          return text && name ? { name, text, rating } : null;
        })
      : d.reviews,
  };
}
