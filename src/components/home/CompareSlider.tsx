"use client";

import { useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import SectionTitle from "./SectionTitle";

// The two photos overlap only in the middle of the frame (each is offset to
// keep its subject in view), so the divider travels within that overlap.
const MIN = 38;
const MAX = 73;

export default function CompareSlider({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  if (!before || !after) return null;

  const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));
  const moveTo = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (r && r.width) setPos(clamp(((clientX - r.left) / r.width) * 100));
  };

  return (
    <section className="sec sec-wide">
      <SectionTitle title="Shop by Everyday Needs" />
      <div
        ref={box}
        className="cmp"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <div className="cmp-side cmp-after">
          <img src={after} alt="After: an organised kitchen" loading="lazy" draggable={false} />
        </div>
        <div className="cmp-side cmp-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={before} alt="Before: a cluttered kitchen" loading="lazy" draggable={false} />
        </div>
        <div className="cmp-bar" style={{ left: `${pos}%` }} />
        <button
          type="button"
          className="cmp-knob"
          style={{ left: `${pos}%` }}
          role="slider"
          aria-label="Drag to compare before and after"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={Math.round(pos)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setPos((p) => clamp(p - 3));
            if (e.key === "ArrowRight") setPos((p) => clamp(p + 3));
          }}
        >
          <ChevronsLeftRight strokeWidth={2.4} />
        </button>
      </div>
    </section>
  );
}
