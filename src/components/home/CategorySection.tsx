import Link from "next/link";
import SectionTitle from "./SectionTitle";
import { categoryHref, type SiteCategory } from "@/lib/siteDefaults";

export default function CategorySection({ categories }: { categories: SiteCategory[] }) {
  if (!categories.length) return null;
  return (
    <section className="sec" id="TopCategories">
      <SectionTitle title="Shop by Category" />
      <div className="cat-grid">
        {categories.map((c) => (
          <Link key={c.name} href={categoryHref(c)} className="cat-item">
            <div className="cat-pic">
              {c.img ? <img src={c.img} alt="" loading="lazy" /> : <span className="cat-ph" />}
            </div>
            <div className="cat-nm">{c.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
