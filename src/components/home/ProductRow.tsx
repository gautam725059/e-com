import ProductCard from "@/components/store/ProductCard";
import SectionTitle from "./SectionTitle";
import type { Product } from "@/types";

// A titled product grid. `oneRow` keeps desktop to a single row of five.
export default function ProductRow({
  title,
  products,
  oneRow = false,
}: {
  title: string;
  products: Product[];
  oneRow?: boolean;
}) {
  if (!products.length) return null;
  return (
    <section className="sec">
      <SectionTitle title={title} />
      <div className="prod-wrap">
        <div className={`prod-g home${oneRow ? " one-row" : ""}`}>
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
