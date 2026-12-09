"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { ArrowDown, ArrowUp, Film, ImageIcon, Plus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { DEFAULT_SITE, SITE_LIMITS, type SiteContent } from "@/lib/siteDefaults";

// Admin → "Banners & Media": every poster, banner and video on the storefront.

// Browser-side Supabase client — used only to send a file to the one-time signed
// upload URL the server hands out after checking the admin password.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key",
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/avif";
const VIDEO_TYPES = "video/mp4,video/webm";

async function uploadFile(file: File, adminPass: string): Promise<string> {
  const r = await fetch("/api/admin/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-pass": adminPass },
    body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Could not start the upload.");

  const { error } = await supabase.storage
    .from(d.bucket)
    .uploadToSignedUrl(d.path, d.token, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return d.url as string;
}

const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#967850]/30 focus:border-[#967850]";

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sm:p-6">
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      {hint && <p className="text-xs text-gray-500 mt-1 mb-4 max-w-3xl">{hint}</p>}
      <div className={hint ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-1">{label}</span>
      {children}
    </label>
  );
}

// One image or video slot: preview + upload/replace + remove.
function MediaField({
  label,
  value,
  onChange,
  adminPass,
  onError,
  kind = "image",
  shape = "wide",
  optional = false,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  adminPass: string;
  onError: (msg: string) => void;
  kind?: "image" | "video";
  shape?: "wide" | "square" | "tall";
  optional?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const box = shape === "square" ? "w-24 h-24" : shape === "tall" ? "w-20 h-36" : "w-40 h-24";

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadFile(file, adminPass));
    } catch (err: any) {
      onError(String(err.message || err));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <span className="block text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-1">{label}</span>
      <div className="flex items-start gap-3">
        <div className={`${box} flex-shrink-0 rounded-lg border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center text-gray-300`}>
          {value ? (
            kind === "video" ? (
              <video src={value} className="w-full h-full object-cover" muted playsInline controls preload="metadata" />
            ) : (
              <img src={value} alt="" className="w-full h-full object-contain" />
            )
          ) : kind === "video" ? (
            <Film size={22} />
          ) : (
            <ImageIcon size={22} />
          )}
        </div>
        <div className="flex flex-col gap-2 min-w-0">
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#967850]/40 text-[#967850] text-xs font-bold hover:bg-[#967850]/5 disabled:opacity-50 disabled:cursor-wait"
          >
            <Upload size={14} />
            {busy ? "Uploading…" : value ? "Replace" : kind === "video" ? "Upload video" : "Upload image"}
          </button>
          {value && optional && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50"
            >
              <Trash2 size={13} /> Remove
            </button>
          )}
          <span className="text-[11px] text-gray-400">
            {kind === "video" ? "MP4 or WEBM · up to 50 MB" : "JPG, PNG, WEBP · up to 10 MB"}
          </span>
        </div>
        <input
          ref={input}
          type="file"
          accept={kind === "video" ? VIDEO_TYPES : IMAGE_TYPES}
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

// Reorder / delete controls for one row of a list.
function RowTools({ i, n, onMove, onRemove }: { i: number; n: number; onMove: (d: -1 | 1) => void; onRemove: () => void }) {
  const btn = "p-1.5 rounded-md text-gray-400 hover:text-gray-800 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="flex items-center gap-0.5 ml-auto flex-shrink-0">
      <button type="button" className={btn} disabled={i === 0} onClick={() => onMove(-1)} aria-label="Move up">
        <ArrowUp size={15} />
      </button>
      <button type="button" className={btn} disabled={i === n - 1} onClick={() => onMove(1)} aria-label="Move down">
        <ArrowDown size={15} />
      </button>
      <button type="button" className="p-1.5 rounded-md text-red-400 hover:text-red-600 hover:bg-red-50" onClick={onRemove} aria-label="Remove">
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function AddButton({ onClick, disabled, children }: { onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-gray-300 text-xs font-bold text-gray-600 hover:border-[#967850] hover:text-[#967850] disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <Plus size={14} /> {children}
    </button>
  );
}

type ListKey = "categories" | "promos" | "reels" | "lifestyle" | "reviews";

export default function MediaManager({
  adminPass,
  notify,
  onSaved,
}: {
  adminPass: string;
  notify: (msg: string) => void;
  onSaved?: (content: SiteContent) => void;
}) {
  const [c, setC] = useState<SiteContent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch("/api/admin/site", { headers: { "x-admin-pass": adminPass } });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Could not load the storefront media.");
        if (alive) setC(d.content);
      } catch (err: any) {
        if (alive) setLoadError(String(err.message || err));
      }
    })();
    return () => {
      alive = false;
    };
  }, [adminPass]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (loadError) return <div className="bg-red-50 text-red-700 border border-red-100 rounded-xl p-5 text-sm">{loadError}</div>;
  if (!c) return <div className="text-sm text-gray-400 p-6">Loading banners &amp; media…</div>;

  const update = (fn: (draft: SiteContent) => void) => {
    setC((prev) => {
      if (!prev) return prev;
      const draft: SiteContent = JSON.parse(JSON.stringify(prev));
      fn(draft);
      return draft;
    });
    setDirty(true);
  };

  const move = (key: ListKey, i: number, d: -1 | 1) =>
    update((s) => {
      const list = s[key] as unknown[];
      const j = i + d;
      if (j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]];
    });
  const remove = (key: ListKey, i: number) => update((s) => void (s[key] as unknown[]).splice(i, 1));

  async function save() {
    if (!c || saving) return;
    setSaving(true);
    try {
      const r = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-pass": adminPass },
        body: JSON.stringify({ content: c }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not save.");
      setC(d.content);
      setDirty(false);
      onSaved?.(d.content);
      notify("Saved ✅ — the storefront updates within a few seconds.");
    } catch (err: any) {
      notify(String(err.message || err));
    } finally {
      setSaving(false);
    }
  }

  function resetToTheme() {
    if (!window.confirm("Replace everything on this tab with the original theme artwork? Nothing is published until you press Save.")) return;
    setC(JSON.parse(JSON.stringify(DEFAULT_SITE)));
    setDirty(true);
  }

  const media = { adminPass, onError: notify };
  const row = "flex flex-wrap items-start gap-4 p-4 rounded-lg border border-gray-100 bg-gray-50/60";

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 max-w-2xl">
          Change any banner, poster or video shown on the store. Upload a file, press <b>Save changes</b>, and it goes live.
        </p>
        <button type="button" onClick={resetToTheme} className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900">
          <RotateCcw size={14} /> Reset to theme artwork
        </button>
      </div>

      <Card title="Top sale strip" hint="The thin offer banner above the logo. Best as a wide transparent PNG, about 1100 × 130 px.">
        <div className={row}>
          <MediaField label="Strip artwork" value={c.strip.img} onChange={(v) => update((s) => void (s.strip.img = v))} optional {...media} />
          <div className="flex-1 min-w-[220px] space-y-3">
            <Labeled label="Opens (link)">
              <input className={inputCls} value={c.strip.link} placeholder="/products" onChange={(e) => update((s) => void (s.strip.link = e.target.value))} />
            </Labeled>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-[#967850]" checked={c.strip.show} onChange={(e) => update((s) => void (s.strip.show = e.target.checked))} />
              Show the strip on the store
            </label>
          </div>
        </div>
      </Card>

      <Card title="Main banner (hero)" hint="The big banner under the header. Desktop: about 2160 × 1000 px with the subject on the right — the headline sits on the left. The phone image is optional (about 1170 × 660 px); without it the desktop image is cropped.">
        <div className={row}>
          <MediaField label="Desktop banner" value={c.hero.img} onChange={(v) => update((s) => void (s.hero.img = v))} {...media} />
          <MediaField label="Phone banner (optional)" value={c.hero.imgMobile} onChange={(v) => update((s) => void (s.hero.imgMobile = v))} optional {...media} />
          <div className="flex-1 min-w-[240px] space-y-3">
            <Labeled label="Headline">
              <input className={inputCls} maxLength={120} value={c.hero.title} onChange={(e) => update((s) => void (s.hero.title = e.target.value))} />
            </Labeled>
            <Labeled label="Sub-text (desktop only)">
              <textarea className={inputCls} rows={2} maxLength={240} value={c.hero.subtitle} onChange={(e) => update((s) => void (s.hero.subtitle = e.target.value))} />
            </Labeled>
            <Labeled label="Opens (link)">
              <input className={inputCls} value={c.hero.link} placeholder="/products" onChange={(e) => update((s) => void (s.hero.link = e.target.value))} />
            </Labeled>
          </div>
        </div>
      </Card>

      <Card title="Shop by Category tiles" hint="Square images, about 600 × 600 px, on a white background. A tile opens the category with the same name — products you add to that category in Catalog appear there. Fill “Custom link” only to send a tile somewhere else.">
        <div className="space-y-3">
          {c.categories.map((cat, i) => (
            <div className={row} key={i}>
              <MediaField label={`Tile ${i + 1}`} shape="square" value={cat.img} onChange={(v) => update((s) => void (s.categories[i].img = v))} optional {...media} />
              <div className="flex-1 min-w-[200px] space-y-3">
                <Labeled label="Category name">
                  <input className={inputCls} maxLength={60} value={cat.name} onChange={(e) => update((s) => void (s.categories[i].name = e.target.value))} />
                </Labeled>
                <Labeled label="Custom link (optional)">
                  <input className={inputCls} value={cat.link} placeholder="Leave empty to open this category" onChange={(e) => update((s) => void (s.categories[i].link = e.target.value))} />
                </Labeled>
              </div>
              <RowTools i={i} n={c.categories.length} onMove={(d) => move("categories", i, d)} onRemove={() => remove("categories", i)} />
            </div>
          ))}
        </div>
        <AddButton disabled={c.categories.length >= SITE_LIMITS.categories} onClick={() => update((s) => void s.categories.push({ name: "New Category", img: "", link: "" }))}>
          Add category
        </AddButton>
      </Card>

      <Card title="Promo banners" hint="The row of banners under the categories (three on desktop, swipeable on phones). About 1650 × 950 px each. Put the text and the “Shop now” button inside the artwork.">
        <div className="space-y-3">
          {c.promos.map((b, i) => (
            <div className={row} key={i}>
              <MediaField label={`Banner ${i + 1}`} value={b.img} onChange={(v) => update((s) => void (s.promos[i].img = v))} {...media} />
              <div className="flex-1 min-w-[200px]">
                <Labeled label="Opens (link)">
                  <input className={inputCls} value={b.link} placeholder="/products" onChange={(e) => update((s) => void (s.promos[i].link = e.target.value))} />
                </Labeled>
              </div>
              <RowTools i={i} n={c.promos.length} onMove={(d) => move("promos", i, d)} onRemove={() => remove("promos", i)} />
            </div>
          ))}
        </div>
        <AddButton disabled={c.promos.length >= SITE_LIMITS.promos} onClick={() => update((s) => void s.promos.push({ img: DEFAULT_SITE.promos[0].img, link: "/products" }))}>
          Add banner
        </AddButton>
      </Card>

      <Card title="Before / After slider" hint="“Shop by Everyday Needs”. Two photos of the same scene, about 1670 × 940 px, with the subject near the middle. Remove either one to hide the section.">
        <div className={row}>
          <MediaField label="Before (left)" value={c.compare.before} onChange={(v) => update((s) => void (s.compare.before = v))} optional {...media} />
          <MediaField label="After (right)" value={c.compare.after} onChange={(v) => update((s) => void (s.compare.after = v))} optional {...media} />
        </div>
      </Card>

      <Card title="Videos" hint="“Little things. Big impact.” Vertical videos (9:16), ideally under 20 MB so they start quickly. The poster is the still image shown before play. A tile with no video shows only its poster.">
        <div className="space-y-3">
          {c.reels.map((r, i) => (
            <div className={row} key={i}>
              <MediaField label={`Poster ${i + 1}`} shape="tall" value={r.poster} onChange={(v) => update((s) => void (s.reels[i].poster = v))} optional {...media} />
              <MediaField label="Video" kind="video" shape="tall" value={r.video} onChange={(v) => update((s) => void (s.reels[i].video = v))} optional {...media} />
              <div className="flex-1 min-w-[200px]">
                <Labeled label="“Shop now” link (optional)">
                  <input className={inputCls} value={r.link} placeholder="/products" onChange={(e) => update((s) => void (s.reels[i].link = e.target.value))} />
                </Labeled>
              </div>
              <RowTools i={i} n={c.reels.length} onMove={(d) => move("reels", i, d)} onRemove={() => remove("reels", i)} />
            </div>
          ))}
        </div>
        <AddButton disabled={c.reels.length >= SITE_LIMITS.reels} onClick={() => update((s) => void s.reels.push({ poster: DEFAULT_SITE.reels[0].poster, video: "", link: "" }))}>
          Add video
        </AddButton>
      </Card>

      <Card title="Lifestyle images" hint="“Small upgrades. Beautiful living.” Wide photos, about 1670 × 940 px, shown two per row.">
        <div className="space-y-3">
          {c.lifestyle.map((b, i) => (
            <div className={row} key={i}>
              <MediaField label={`Image ${i + 1}`} value={b.img} onChange={(v) => update((s) => void (s.lifestyle[i].img = v))} {...media} />
              <div className="flex-1 min-w-[200px]">
                <Labeled label="Opens (link)">
                  <input className={inputCls} value={b.link} placeholder="/products" onChange={(e) => update((s) => void (s.lifestyle[i].link = e.target.value))} />
                </Labeled>
              </div>
              <RowTools i={i} n={c.lifestyle.length} onMove={(d) => move("lifestyle", i, d)} onRemove={() => remove("lifestyle", i)} />
            </div>
          ))}
        </div>
        <AddButton disabled={c.lifestyle.length >= SITE_LIMITS.lifestyle} onClick={() => update((s) => void s.lifestyle.push({ img: DEFAULT_SITE.lifestyle[0].img, link: "/products" }))}>
          Add image
        </AddButton>
      </Card>

      <Card title="Customer reviews" hint="The review cards in “Customer Testimonial”. Keep each review under about 200 characters so it fits the card.">
        <div className="space-y-3">
          {c.reviews.map((r, i) => (
            <div className={row} key={i}>
              <div className="flex-1 min-w-[240px] space-y-3">
                <Labeled label={`Review ${i + 1}`}>
                  <textarea className={inputCls} rows={3} maxLength={400} value={r.text} onChange={(e) => update((s) => void (s.reviews[i].text = e.target.value))} />
                </Labeled>
                <div className="grid grid-cols-[1fr_110px] gap-3">
                  <Labeled label="Customer name">
                    <input className={inputCls} maxLength={60} value={r.name} onChange={(e) => update((s) => void (s.reviews[i].name = e.target.value))} />
                  </Labeled>
                  <Labeled label="Stars">
                    <select className={inputCls} value={r.rating} onChange={(e) => update((s) => void (s.reviews[i].rating = Number(e.target.value)))}>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </Labeled>
                </div>
              </div>
              <RowTools i={i} n={c.reviews.length} onMove={(d) => move("reviews", i, d)} onRemove={() => remove("reviews", i)} />
            </div>
          ))}
        </div>
        <AddButton disabled={c.reviews.length >= SITE_LIMITS.reviews} onClick={() => update((s) => void s.reviews.push({ name: "", text: "", rating: 5 }))}>
          Add review
        </AddButton>
      </Card>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 right-0 left-0 lg:left-64 z-30 bg-white/95 backdrop-blur border-t border-gray-200 px-6 py-3 flex items-center justify-between gap-4">
        <span className={`text-sm ${dirty ? "text-amber-600 font-semibold" : "text-gray-400"}`}>
          {dirty ? "You have unsaved changes." : "Everything is saved."}
        </span>
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving}
          className="inline-flex items-center gap-2 bg-[#967850] text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-[#7d6340] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Save size={16} /> {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
