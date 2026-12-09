"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { useSite } from "@/context/SiteContext";
import { useStore } from "@/context/StoreContext";
import { categoryHref } from "@/lib/siteDefaults";
import { INSTAGRAM_URL, SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_HREF } from "@/lib/data";

// lucide dropped brand icons — inline SVG glyphs.
const Instagram = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const Facebook = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M14 22v-8h3l.5-3.5H14V8.3c0-1 .3-1.8 1.8-1.8h1.9V3.3c-.3 0-1.5-.2-2.8-.2-2.8 0-4.6 1.7-4.6 4.8v2.6H7.2V14h3.1v8H14z" />
  </svg>
);
const Youtube = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
    <rect x="2.5" y="5" width="19" height="14" rx="4" />
    <path d="M10 9.2v5.6l5-2.8-5-2.8z" fill="currentColor" stroke="none" />
  </svg>
);
const Pinterest = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2a10 10 0 00-3.6 19.3c-.1-.8-.2-2 0-2.900l1.200-5s-.3-.6-.3-1.500c0-1.400.8-2.500 1.800-2.500.9 0 1.300.6 1.300 1.400 0 .9-.5 2.100-.8 3.300-.2 1 .5 1.800 1.500 1.800 1.800 0 3.100-1.900 3.100-4.600 0-2.400-1.700-4.100-4.200-4.100a4.300 4.300 0 00-4.500 4.300c0 .9.300 1.800.7 2.300.1.100.1.200.1.300l-.3 1.100c0 .2-.2.2-.4.100-1.200-.6-2-2.400-2-3.900 0-3.100 2.300-6 6.600-6 3.500 0 6.100 2.500 6.100 5.800 0 3.400-2.200 6.200-5.200 6.200-1 0-2-.5-2.300-1.100l-.6 2.400c-.2.900-.8 2-1.200 2.600A10 10 0 1012 2z" />
  </svg>
);

const House = () => (
  <svg className="ft-house" viewBox="0 0 260 150" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 146h252M30 146V78l62-52 62 52v68M18 88l74-62 74 62M116 46V14h26v54M110 14h38" />
    <path d="M44 104h30v28H44zM59 104v28M44 118h30M96 146v-34h32v34" />
    <path d="M190 146v-26h40v26M196 120c-6-16 2-34 14-44M210 120c-2-22 4-40 14-56M222 120c6-14 16-22 26-26M205 120c-14-8-22-22-22-36" />
  </svg>
);

export default function Footer() {
  const { categories } = useSite();
  const { dispatch } = useStore();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      const r = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not sign you up right now.");
      setEmail("");
      setNote("Thank you — you're on the list.");
    } catch (err: any) {
      setNote(String(err.message || err));
    } finally {
      setBusy(false);
    }
  }

  const half = Math.ceil(categories.length / 2);

  return (
    <div className="footer-wrap">
      <footer className="footer">
        <div className="ft-row">
          <div>
            <Link href="/" className="ft-logo" aria-label="Shanya home">
              <img src="/theme/logo.webp" alt="Shanya" loading="lazy" />
            </Link>
            <p className="ft-news">Be the first to discover new arrivals, smart innovations and exclusive offers.</p>
            <form className="ft-form" onSubmit={subscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
              />
              <button type="submit" aria-label="Subscribe" disabled={busy}>
                <ArrowRight size={22} strokeWidth={1.6} />
              </button>
            </form>
            <p className="ft-note" role="status">{note}</p>

            <div className="ft-socs">
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="ft-soc" aria-label="Instagram"><Instagram /></a>
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="ft-soc" aria-label="Facebook"><Facebook /></a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer" className="ft-soc" aria-label="YouTube"><Youtube /></a>
              <a href="https://www.pinterest.com/" target="_blank" rel="noreferrer" className="ft-soc" aria-label="Pinterest"><Pinterest /></a>
            </div>
            <a href={SUPPORT_PHONE_HREF} className="ft-contact"><Phone strokeWidth={1.6} /> T : {SUPPORT_PHONE}</a>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="ft-contact"><Mail strokeWidth={1.6} /> E : {SUPPORT_EMAIL}</a>
          </div>

          <div>
            <div className="ft-ct">Customer Care</div>
            <Link href="/contact" className="ft-lk">Contact Us</Link>
            <Link href="/track-order" className="ft-lk">Track Your Order</Link>
            <Link href="/shipping-policy" className="ft-lk">Shipping &amp; Delivery</Link>
            <Link href="/returns" className="ft-lk">Returns &amp; Refunds</Link>
            <Link href="/returns" className="ft-lk">Cancellation Policy</Link>
            <Link href="/contact" className="ft-lk">Help &amp; FAQs</Link>
          </div>
        </div>

        <div className="ft-row">
          <div>
            <div className="ft-ct">Explore Shanya</div>
            <div className="ft-cols">
              <div>
                {categories.slice(0, half).map((c) => (
                  <Link key={c.name} href={categoryHref(c)} className="ft-lk">{c.name}</Link>
                ))}
              </div>
              <div>
                {categories.slice(half).map((c) => (
                  <Link key={c.name} href={categoryHref(c)} className="ft-lk">{c.name}</Link>
                ))}
                <Link href="/products" className="ft-lk">New Arrivals</Link>
                <Link href="/products" className="ft-lk">Best Sellers</Link>
              </div>
            </div>
          </div>

          <div>
            <div className="ft-ct">Quick Links</div>
            <Link href="/contact" className="ft-lk">About Shanya</Link>
            <Link href="/login" className="ft-lk">My Account</Link>
            <Link href="/track-order" className="ft-lk">My Orders</Link>
            <button type="button" className="ft-lk" onClick={() => dispatch({ type: "TOGGLE_WISHLIST_MODAL" })}>My Wishlist</button>
            <Link href="/cart" className="ft-lk">Shopping Cart</Link>
            <Link href="/products" className="ft-lk">Shop All</Link>
          </div>
        </div>

        <House />

        <div className="ft-bot">
          <div>© 2026 Shanya · DAG Enterprises. All rights reserved.</div>
          <div className="ft-pols">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <span>|</span>
            <Link href="/terms">Terms &amp; Conditions</Link>
          </div>
          <div className="ft-pay" aria-label="Accepted payments: Visa, Mastercard, UPI, RuPay">
            <span className="pay visa">VISA</span>
            <span className="pay">
              <svg viewBox="0 0 40 24" aria-hidden>
                <circle cx="14" cy="12" r="10" fill="#eb001b" />
                <circle cx="26" cy="12" r="10" fill="#f79e1b" />
                <path d="M20 4a10 10 0 000 16 10 10 0 000-16z" fill="#ff5f00" />
              </svg>
            </span>
            <span className="pay upi">UPI<b>›</b></span>
            <span className="pay rupay">RuPay<b>›</b></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
