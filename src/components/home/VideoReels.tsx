"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Play, Pause } from "lucide-react";
import SectionTitle from "./SectionTitle";
import type { SiteReel } from "@/lib/siteDefaults";

export default function VideoReels({ reels }: { reels: SiteReel[] }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  if (!reels.length) return null;

  const toggle = (i: number) => {
    const v = videos.current[i];
    if (!v) return;
    if (playing === i) {
      v.pause();
      setPlaying(null);
      return;
    }
    // Only one reel plays at a time.
    videos.current.forEach((o, idx) => idx !== i && o?.pause());
    v.play().then(
      () => setPlaying(i),
      () => setPlaying(null)
    );
  };

  return (
    <section className="sec">
      <SectionTitle title="Little things. Big impact." />
      <div className="reel-g">
        {reels.map((r, i) => {
          const poster = r.poster ? <img src={r.poster} alt="" loading="lazy" /> : null;

          // No video uploaded yet → a plain poster tile (optionally a link).
          if (!r.video) {
            return r.link ? (
              <Link key={i} href={r.link} className="reel" aria-label={`Collection ${i + 1} — shop now`}>
                {poster}
              </Link>
            ) : (
              <div key={i} className="reel">
                {poster}
              </div>
            );
          }

          const on = playing === i;
          return (
            <div key={i} className={`reel${on ? " playing" : ""}`}>
              <video
                ref={(el) => {
                  videos.current[i] = el;
                }}
                src={r.video}
                poster={r.poster || undefined}
                preload={r.poster ? "none" : "metadata"}
                playsInline
                loop
                onPause={() => setPlaying((p) => (p === i ? null : p))}
              />
              <button
                type="button"
                className="reel-btn"
                onClick={() => toggle(i)}
                aria-label={on ? `Pause video ${i + 1}` : `Play video ${i + 1}`}
              >
                <span className="reel-play">{on ? <Pause /> : <Play />}</span>
              </button>
              {r.link && (
                <Link href={r.link} className="reel-shop">
                  Shop now
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
