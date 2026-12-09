"use client";

import { createContext, useContext } from "react";
import { DEFAULT_SITE, type SiteContent } from "@/lib/siteDefaults";

// Admin-editable storefront media, loaded once in the root layout and shared
// with client components (header, footer, admin panel).
const SiteContext = createContext<SiteContent>(DEFAULT_SITE);

export function SiteProvider({ value, children }: { value: SiteContent; children: React.ReactNode }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
