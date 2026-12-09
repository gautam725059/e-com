import Link from "next/link";
import type { SiteBanner } from "@/lib/siteDefaults";

export default function PromoBanners({ promos }: { promos: SiteBanner[] }) {
  if (!promos.length) return null;
  return (
    <section className="sec" aria-label="Offers">
      <div className="promo-g">
        {promos.map((b, i) =>
          b.link ? (
            <Link key={i} href={b.link} className="promo" aria-label={`Offer ${i + 1} — shop now`}>
              <img src={b.img} alt="" loading="lazy" />
            </Link>
          ) : (
            <div key={i} className="promo">
              <img src={b.img} alt="" loading="lazy" />
            </div>
          )
        )}
      </div>
    </section>
  );
}
