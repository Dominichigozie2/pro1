import "./site.css";
import { getCategories } from "@/lib/catalog";
import { CartProvider } from "@/components/site/CartContext";
import { CartDrawer } from "@/components/site/CartDrawer";
import { DitherCanvas } from "@/components/site/DitherCanvas";
import { MotionShell } from "@/components/site/MotionShell";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories();

  return (
    <CartProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="grain" aria-hidden="true" />
      <DitherCanvas />
      <MotionShell />
      <Navbar />
      <CartDrawer />
      <main id="main">{children}</main>
      <Footer categories={categories} />
    </CartProvider>
  );
}
