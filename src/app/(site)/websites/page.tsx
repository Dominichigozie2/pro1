import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getPublishedProducts } from "@/lib/catalog";
import { MarketplaceCatalog } from "@/components/site/MarketplaceCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Websites",
  description:
    "Browse professionally designed, ready-made websites across Business, Portfolio, E-commerce, Real Estate, SaaS, Agency, Restaurant and more.",
};

export default async function WebsitesPage(props: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const [searchParams, products, categories] = await Promise.all([
    props.searchParams,
    getPublishedProducts(),
    getCategories(),
  ]);

  const initialCategory = searchParams.category || "all";
  const initialQuery = searchParams.q || "";

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="label label--dim">Website Collection</span>
          <h1 className="display-xl">
            Ready-Made
            <br />
            Websites<span className="blue">.</span>
          </h1>
          <p className="lede">
            Every design is art-directed, responsive and production-engineered. Preview any live demo, pick your
            package, or commission something completely bespoke.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <MarketplaceCatalog
            products={products}
            categories={categories}
            initialCategory={initialCategory}
            initialQuery={initialQuery}
          />
        </div>
      </section>

      <section className="section" style={{ borderTop: "1px solid var(--sand-12)", background: "var(--charcoal-1)" }}>
        <div className="container flex" style={{ justifyContent: "space-between", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
          <div>
            <span className="label label--blue">BESPOKE DEVELOPMENT</span>
            <h2 className="display-m" style={{ marginTop: 10 }}>
              Need something completely custom?
            </h2>
            <p className="lede" style={{ marginTop: 14 }}>
              Our studio designs and engineers tailor-made websites from scratch.
            </p>
          </div>
          <Link href="/contact?tab=custom" className="btn btn--primary" data-dither="md">
            Request a Custom Website <span className="btn-arrow">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
