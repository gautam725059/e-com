import type { Metadata } from "next";
import { Montserrat, Inter, Archivo } from "next/font/google";
import "./globals.css";
import "./theme.css";
import "./store.css";
import Script from "next/script";
import { StoreProvider } from "@/context/StoreContext";
import { SiteProvider } from "@/context/SiteContext";
import { getSiteContent } from "@/lib/siteContent";

// Section headings
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

// Body copy
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Hero headline
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shanya — Everyday Home, Kitchen & Lifestyle Essentials | India",
  description:
    "Thoughtfully designed everyday essentials for your home, kitchen and lifestyle. Easy delivery, quality products and secure payments at Shanya.",
};

// Banners, posters and videos are edited from /admin — keep every page fresh.
// (The admin "Save" also revalidates on demand.)
export const revalidate = 10;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSiteContent();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${inter.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-screen">
        <SiteProvider value={site}>
          <StoreProvider>{children}</StoreProvider>
        </SiteProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
