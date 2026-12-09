"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types";

// The live, published catalog for client overlays (search, wishlist).
// `null` while loading.
export function useCatalog(): Product[] | null {
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => alive && setProducts(Array.isArray(d.products) ? d.products : []))
      .catch(() => alive && setProducts([]));
    return () => {
      alive = false;
    };
  }, []);

  return products;
}
