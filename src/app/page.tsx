import StoreLayout from "@/components/layout/StoreLayout";
import HeroSection from "@/components/home/HeroSection";
import TrustBar from "@/components/home/TrustBar";
import CategorySection from "@/components/home/CategorySection";
import PromoBanners from "@/components/home/PromoBanners";
import ProductRow from "@/components/home/ProductRow";
import CompareSlider from "@/components/home/CompareSlider";
import VideoReels from "@/components/home/VideoReels";
import LifestyleGrid from "@/components/home/LifestyleGrid";
import Features from "@/components/home/Features";
import Testimonials from "@/components/home/Testimonials";
import { getCatalog } from "@/lib/catalog";
import { getSiteContent } from "@/lib/siteContent";

export const revalidate = 10;

export default async function Home() {
  const [catalog, site] = await Promise.all([getCatalog(), getSiteContent()]);

  // Trending = most-reviewed first; New Arrivals = most recently added first.
  const trending = [...catalog].sort((a, b) => b.reviews - a.reviews).slice(0, 10);
  const newest = [...catalog].sort((a, b) => b.id - a.id).slice(0, 6);

  return (
    <StoreLayout>
      <HeroSection hero={site.hero} />
      <TrustBar />
      <CategorySection categories={site.categories} />
      <PromoBanners promos={site.promos} />
      <ProductRow title="Trending Right Now" products={trending} />
      <CompareSlider before={site.compare.before} after={site.compare.after} />
      <ProductRow title="New Arrivals" products={newest} oneRow />
      <VideoReels reels={site.reels} />
      <LifestyleGrid items={site.lifestyle} />
      <Features />
      <Testimonials reviews={site.reviews} />
    </StoreLayout>
  );
}
