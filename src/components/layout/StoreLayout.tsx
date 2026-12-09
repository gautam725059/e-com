import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Overlays from "@/components/overlays/Overlays";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import TopStrip from "@/components/home/TopStrip";

// Shared chrome for every storefront page: sale strip, header, content, footer,
// the cart/wishlist/search overlays and the floating WhatsApp button — all
// inside the `.sh` theme scope.
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sh">
      <TopStrip />
      <Navbar />
      {children}
      <Footer />
      <Overlays />
      <WhatsAppButton />
    </div>
  );
}
