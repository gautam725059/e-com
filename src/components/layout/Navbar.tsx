"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Heart, User, ShoppingCart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import BrandLogo from "./BrandLogo";

export default function Navbar() {
  const { dispatch, cartCount, wishlistCount } = useStore();
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 90);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`nav${stuck ? " stuck" : ""}`}>
      <Link href="/" className="logo" aria-label="Shanya home">
        <BrandLogo />
      </Link>

      <button type="button" className="nav-search" onClick={() => dispatch({ type: "TOGGLE_SEARCH" })}>
        <Search size={17} strokeWidth={2.2} aria-hidden />
        <span>Search for products...</span>
      </button>

      <div className="nav-r">
        <button type="button" className="nav-ic" aria-label="Wishlist" onClick={() => dispatch({ type: "TOGGLE_WISHLIST_MODAL" })}>
          <Heart strokeWidth={2} />
          {wishlistCount > 0 && <span className="cdot">{wishlistCount}</span>}
        </button>
        <Link href="/login" className="nav-ic" aria-label="Account">
          <User strokeWidth={2} />
        </Link>
        <button type="button" className="nav-ic" aria-label="Cart" onClick={() => dispatch({ type: "TOGGLE_CART" })}>
          <ShoppingCart strokeWidth={2} />
          {cartCount > 0 && <span className="cdot">{cartCount}</span>}
        </button>
      </div>
    </nav>
  );
}
