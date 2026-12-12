import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { ProductPreviewViewer } from "@/components/site/ProductPreviewViewer";
import { PackageSelector } from "@/components/site/PackageSelector";
import { ProductCard } from "@/components/site/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Website Not Found" };
  return {
    title: `${product.name} — ${product.category.name}`,
    description: product.description,
  };
}

export default async function ProductDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.id, product.categoryId, 3);

  return (
    <>
      <section className="pdp-hero">
        <div className="container">
          <nav className="pdp-crumbs label" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/websites">Websites</Link>
            <span>/</span>
            <Link href={`/websites?category=${product.category.slug}`}>{product.category.name}</Link>
            <span>/</span>
            <span className="label--blue">{product.name}</span>
          </nav>

          <div className="pdp-head">
            <div>
              <span className="label label--blue">
                {product.category.code} / {product.category.name} · {product.pages}{" "}
                {product.pages === 1 ? "PAGE" : "PAGES"}
              </span>
              <h1 className="display-l" style={{ marginTop: 12 }}>
                {product.name}
                <span className="blue">.</span>
              </h1>
              <p className="lede" style={{ marginTop: 14 }}>
                {product.tagline}
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <span className="label label--dim">STARTING FROM</span>
              <div className="display-m" style={{ marginTop: 4 }}>
                {formatPrice(product.fromPrice)}
              </div>
              <a href="#packages" className="btn btn--primary btn--sm mt-s" data-dither="sm">
                Choose Package <span className="btn-arrow">↓</span>
              </a>
            </div>
          </div>

          <ProductPreviewViewer
            slug={product.slug}
            name={product.name}
            preview={product.preview}
            screenshots={product.screenshots}
            demoUrl={product.demoUrl}
          />
        </div>
      </section>

      <section className="section">
        <div className="container pdp-body">
          <div>
            <div className="pdp-block">
              <span className="label label--blue">01 / OVERVIEW</span>
              <h2 className="display-m" style={{ marginTop: 12 }}>
                Built for clarity, craft &amp; conversion.
              </h2>
              <p className="lede" style={{ marginTop: 20, maxWidth: "60ch" }}>
                {product.description}
              </p>
            </div>

            <div className="pdp-block">
              <span className="label label--blue">02 / FEATURES &amp; FUNCTIONALITY</span>
              <h3 className="display-s" style={{ marginTop: 12 }}>
                Everything engineered out of the box
              </h3>
              <ul className="pdp-feature-grid">
                {product.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            <div className="pdp-block">
              <span className="label label--blue">03 / TECHNOLOGIES USED</span>
              <h3 className="display-s" style={{ marginTop: 12 }}>
                Clean modern production stack
              </h3>
              <div className="chips mt-m">
                {product.technologies.map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pdp-block">
              <span className="label label--blue">04 / RESPONSIVE ARCHITECTURE</span>
              <h3 className="display-s" style={{ marginTop: 12 }}>
                Desktop, tablet &amp; mobile ready
              </h3>
              <p className="lede" style={{ marginTop: 16, maxWidth: "58ch" }}>
                {product.responsiveInfo ||
                  "Engineered mobile-first with bespoke breakpoints for phones, tablets, laptops and large displays. Accessibility, keyboard focus and reduced-motion preferences respected throughout."}
              </p>
            </div>
          </div>

          <PackageSelector product={product} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="section" style={{ borderTop: "1px solid var(--sand-12)", background: "var(--charcoal-1)" }}>
          <div className="container">
            <div className="flex" style={{ justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap", marginBottom: 40 }}>
              <div>
                <span className="label label--blue">EXPLORE MORE</span>
                <h2 className="display-m" style={{ marginTop: 10 }}>
                  Related Websites.
                </h2>
              </div>
              <Link href="/websites" className="btn btn--sm">
                View All Websites <span className="btn-arrow">→</span>
              </Link>
            </div>
            <div className="editorial-grid">
              {related.slice(0, 2).map((item, i) => (
                <ProductCard key={item.id} product={item} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
