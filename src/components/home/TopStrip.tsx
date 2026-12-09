"use client";

import Link from "next/link";
import { useSite } from "@/context/SiteContext";

// Patterned sale strip above the header. The artwork is set from /admin.
export default function TopStrip() {
  const { strip } = useSite();
  if (!strip.show || !strip.img) return null;

  const img = <img src={strip.img} alt="Current offer" />;
  return <div className="strip">{strip.link ? <Link href={strip.link}>{img}</Link> : img}</div>;
}
