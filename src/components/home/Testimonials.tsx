"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import SectionTitle from "./SectionTitle";
import type { SiteReview } from "@/lib/siteDefaults";

// Hand-drawn flourishes in the card corners.
const Arc = () => (
  <svg className="tcard-sq tl" viewBox="0 0 100 60" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M0 44c26 4 44-2 54-14 8-10 8-22 4-30" />
  </svg>
);
const Squiggle = () => (
  <svg className="tcard-sq br" viewBox="0 0 100 60" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <path d="M6 60c-4-20 4-36 16-36s16 14 8 24-18 2-12-12M40 60c-2-14 6-26 16-26s14 12 6 20M62 54c8 8 22 6 24-6 2-10-2-18 14-22" />
  </svg>
);

export default function Testimonials({ reviews }: { reviews: SiteReview[] }) {
  const [center, setCenter] = useState(Math.min(2, Math.floor(reviews.length / 2)));
  const n = reviews.length;
  if (!n) return null;

  // Show up to two neighbours either side without repeating a review.
  const reach = Math.min(2, Math.floor((n - 1) / 2));
  const offsets = Array.from({ length: reach * 2 + 1 }, (_, k) => k - reach);
  const step = (d: number) => setCenter((c) => (c + d + n) % n);

  return (
    <section className="sec">
      <SectionTitle title="Customer Testimonial" />
      <div className="testi">
        {n > 1 && (
          <button type="button" className="testi-arrow" onClick={() => step(-1)} aria-label="Previous review">
            <ChevronLeft />
          </button>
        )}
        <div className="testi-track" aria-live="polite">
          {offsets.map((off) => {
            const r = reviews[(center + off + n * 2) % n];
            const cls = off === 0 ? " mid" : Math.abs(off) === 2 ? " far" : "";
            return (
              <figure key={off} className={`tcard${cls}`} aria-hidden={off !== 0}>
                <Arc />
                <Squiggle />
                <div className="tcard-in">
                  <div className="tcard-h">Customer Review</div>
                  <blockquote className="tcard-t">{r.text}</blockquote>
                  <figcaption className="tcard-f">
                    <span className="tcard-n">{r.name}</span>
                    <span className="tcard-s" aria-label={`${r.rating} out of 5 stars`}>
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} />
                      ))}
                    </span>
                  </figcaption>
                </div>
              </figure>
            );
          })}
        </div>
        {n > 1 && (
          <button type="button" className="testi-arrow" onClick={() => step(1)} aria-label="Next review">
            <ChevronRight />
          </button>
        )}
      </div>
    </section>
  );
}
