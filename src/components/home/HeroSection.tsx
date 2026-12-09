import Link from "next/link";
import type { SiteContent } from "@/lib/siteDefaults";

export default function HeroSection({ hero }: { hero: SiteContent["hero"] }) {
  const body = (
    <>
      <picture>
        {hero.imgMobile && <source media="(max-width: 640px)" srcSet={hero.imgMobile} />}
        <img className="hero-bg" src={hero.img} alt="" fetchPriority="high" />
      </picture>
      {(hero.title || hero.subtitle) && (
        <div className="hero-content">
          {hero.title && <h1 className="hero-h1">{hero.title}</h1>}
          {hero.subtitle && <p className="hero-sub">{hero.subtitle}</p>}
        </div>
      )}
    </>
  );

  return hero.link ? (
    <Link href={hero.link} className="hero" aria-label={hero.title || "Shop now"}>
      {body}
    </Link>
  ) : (
    <section className="hero">{body}</section>
  );
}
