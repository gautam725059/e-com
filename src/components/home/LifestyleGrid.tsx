import Link from "next/link";
import SectionTitle from "./SectionTitle";
import type { SiteBanner } from "@/lib/siteDefaults";

export default function LifestyleGrid({ items }: { items: SiteBanner[] }) {
  if (!items.length) return null;
  return (
    <section className="sec">
      <SectionTitle eyebrow="Curated for your home" title="Small upgrades. Beautiful living." />
      <div className="life-g">
        {items.map((b, i) =>
          b.link ? (
            <Link key={i} href={b.link} className="life" aria-label={`Collection ${i + 1} — shop now`}>
              <img src={b.img} alt="" loading="lazy" />
            </Link>
          ) : (
            <div key={i} className="life">
              <img src={b.img} alt="" loading="lazy" />
            </div>
          )
        )}
      </div>
    </section>
  );
}
