"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

interface StoreItem {
  id: string;
  sku: string;
  name: string;
  category: "Objects" | "Textiles" | "Lighting" | "Editions";
  price: number;
  note: string;
  variant: number;
}

const CATALOG: StoreItem[] = [
  { id: "p1", sku: "NO. 011", name: "Stoneware Pour-Over Carafe", category: "Objects", price: 68, note: "Hand-thrown matte glaze", variant: 0 },
  { id: "p2", sku: "NO. 014", name: "Brushed Brass Table Lamp", category: "Lighting", price: 240, note: "Warm 2700K dimmer", variant: 3 },
  { id: "p3", sku: "NO. 018", name: "Heavyweight Linen Throw", category: "Textiles", price: 145, note: "Belgian flax, stonewashed", variant: 2 },
  { id: "p4", sku: "NO. 022", name: "Cast Iron Incense Vessel", category: "Objects", price: 54, note: "Sand-cast blackened iron", variant: 1 },
  { id: "p5", sku: "NO. 027", name: "Pleated Paper Pendant", category: "Lighting", price: 185, note: "Hand-folded shade", variant: 3 },
  { id: "p6", sku: "NO. 031", name: "Woven Wool Floor Cushion", category: "Textiles", price: 118, note: "Undyed highland wool", variant: 2 },
  { id: "p7", sku: "NO. 035", name: "Monograph Issue 04", category: "Editions", price: 42, note: "196pp Swiss-bound print", variant: 0 },
  { id: "p8", sku: "NO. 040", name: "Smoked Glass Decanter Set", category: "Editions", price: 96, note: "Mouth-blown, set of 3", variant: 1 },
];

const REVIEWS = [
  {
    author: "Clara M.",
    item: "Brushed Brass Table Lamp",
    quote: "The weight, finish and warm glow feel far beyond the price point. Packaging was plastic-free too.",
  },
  {
    author: "Daniel K.",
    item: "Heavyweight Linen Throw",
    quote: "Ordered on Tuesday, delivered Thursday. Softened beautifully after the first wash.",
  },
  {
    author: "Nora V.",
    item: "Stoneware Pour-Over Carafe",
    quote: "Our morning ritual staple. Holds temperature remarkably well and pours cleanly.",
  },
];

export function VariantCommerce({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [category, setCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"featured" | "asc" | "desc">("featured");
  const [bag, setBag] = useState<Record<string, number>>({ p1: 1 });
  const [bagOpen, setBagOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  const [footerNotice, setFooterNotice] = useState<string | null>(null);

  const categories = ["All", "Objects", "Textiles", "Lighting", "Editions"];

  const filtered = CATALOG.filter((item) => category === "All" || item.category === category).sort(
    (a, b) => {
      if (sortBy === "asc") return a.price - b.price;
      if (sortBy === "desc") return b.price - a.price;
      return 0;
    },
  );

  const bagItems = Object.entries(bag)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = CATALOG.find((c) => c.id === id)!;
      return { ...item, qty };
    });

  const bagCount = bagItems.reduce((sum, i) => sum + i.qty, 0);
  const bagTotal = bagItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  function addToBag(id: string) {
    setBag((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setJustAdded(id);
    window.setTimeout(() => {
      setJustAdded((cur) => (cur === id ? null : cur));
    }, 1100);
  }

  function adjustQty(id: string, delta: number) {
    setBag((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  }

  function handleFooterForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFooterNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v2">
      {/* Announcement Bar */}
      <div className="v2-announce">
        FREE EXPRESS SHIPPING ON ALL ORDERS OVER €80 · AUTUMN / WINTER EDITION NOW LIVE
      </div>

      {/* Storefront Nav */}
      <header className="d-nav">
        <div className="d-wrap d-nav__inner">
          <a href="#top" className="d-nav__brand">
            {product.name}
          </a>

          <ul className="d-nav__links">
            <li><a href="#shop">Shop All</a></li>
            <li><a href="#shop" onClick={() => setCategory("Objects")}>Objects</a></li>
            <li><a href="#shop" onClick={() => setCategory("Lighting")}>Lighting</a></li>
            <li><a href="#reviews">Reviews</a></li>
          </ul>

          <div className="d-nav__right">
            <button
              type="button"
              className="v2-bag-btn"
              onClick={() => setBagOpen(true)}
              aria-label={`Open demo bag with ${bagCount} items`}
            >
              <span>Bag</span>
              <span className="v2-bag-count">{bagCount}</span>
            </button>
            <button
              type="button"
              className="d-nav__toggle"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? "×" : "≡"}
            </button>
          </div>
        </div>

        <nav className={`d-nav__mobile${menuOpen ? " is-open" : ""}`} aria-label="Mobile navigation">
          <a href="#shop" onClick={() => setMenuOpen(false)}>Shop All</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Craft & Features</a>
          <a href="#reviews" onClick={() => setMenuOpen(false)}>Reviews</a>
        </nav>
      </header>

      <main id="top">
        {/* Hero Collection */}
        <section>
          <div className="d-wrap v2-hero">
            <div>
              <span className="d-mono d-accent">NEW COLLECTION · 04 / 2026</span>
              <h1 className="v2-hero__title">{product.tagline}</h1>
              <p className="d-mute" style={{ fontSize: 16, maxWidth: "46ch", marginBottom: 28 }}>
                {product.description}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <a href="#shop" className="d-btn d-btn--accent">
                  Shop the collection →
                </a>
                <button
                  type="button"
                  className="d-btn"
                  onClick={() => setBagOpen(true)}
                >
                  Inspect bag ({bagCount})
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 14 }}>
              <DemoArt
                kind="product"
                accent={product.accent}
                variant={0}
                label="COLLECTION 04"
                aspect="4 / 5"
              />
              <div style={{ display: "grid", gap: 14 }}>
                <DemoArt
                  kind="product"
                  accent={product.accent}
                  variant={1}
                  label="EDITION"
                  aspect="1 / 1"
                />
                <div className="d-mockup-frame" style={{ aspectRatio: "1 / 1" }}>
                  <img
                    src={`/mockups/${product.slug}?page=1`}
                    alt={`${product.name} lookbook detail`}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Product Grid */}
        <section id="shop" className="d-section">
          <div className="d-wrap">
            <div className="v2-toolbar">
              <div>
                <span className="d-mono d-accent">CATALOGUE</span>
                <h2 style={{ fontSize: "clamp(26px, 3.4vw, 42px)", marginTop: 6 }}>
                  {category === "All" ? "All Products" : category} ({filtered.length})
                </h2>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <div className="d-pills" role="tablist" aria-label="Filter products by category">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={category === cat}
                      className={`d-pill${category === cat ? " is-active" : ""}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <label className="sr-only" htmlFor="v2-sort">
                  Sort products
                </label>
                <select
                  id="v2-sort"
                  className="d-select"
                  style={{ width: "auto", padding: "8px 12px", fontSize: 13 }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "featured" | "asc" | "desc")}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="asc">Price: Low to High</option>
                  <option value="desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="v2-products">
              {filtered.map((item) => {
                const added = justAdded === item.id;
                const inBag = bag[item.id] ?? 0;
                return (
                  <article key={item.id} className="v2-product">
                    <DemoArt
                      kind="product"
                      accent={product.accent}
                      variant={item.variant}
                      label={item.sku}
                      aspect="4 / 5"
                    />
                    <div className="v2-product__body">
                      <div className="v2-product__top">
                        <h3 className="v2-product__name">{item.name}</h3>
                        <span className="v2-product__price">€{item.price}</span>
                      </div>
                      <p className="d-mute" style={{ fontSize: 13 }}>
                        {item.note}
                      </p>
                      <button
                        type="button"
                        className={`d-btn d-btn--sm ${added ? "d-btn--accent" : ""}`}
                        style={{ marginTop: "auto", width: "100%" }}
                        onClick={() => addToBag(item.id)}
                      >
                        {added
                          ? "✓ Added to bag"
                          : inBag > 0
                            ? `Quick add (${inBag} in bag)`
                            : "Quick add +"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Storefront Features Strip */}
        <section id="story" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">STOREFRONT EXPERIENCE</span>
                <h2 className="d-head__title">Built to convert with grace</h2>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
              }}
            >
              {(product.features.length > 0
                ? product.features
                : ["Quick-add slide-out bag", "Editorial lookbooks", "Variant selectors", "Verified reviews"]
              ).map((feat, i) => (
                <div
                  key={feat}
                  style={{
                    padding: 20,
                    border: "1px solid var(--d-line)",
                    background: "var(--d-panel)",
                    display: "grid",
                    gap: 8,
                  }}
                >
                  <span className="d-mono d-accent">0{i + 1}</span>
                  <strong style={{ fontFamily: "var(--d-font-display)", fontSize: 17 }}>
                    {feat}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <section id="reviews" className="d-section">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">VERIFIED REVIEWS</span>
                <h2 className="d-head__title">Rated 4.9 / 5 by customers</h2>
              </div>
              <span className="d-mono d-mute">1,240+ ORDERS SHIPPED</span>
            </div>

            <div className="v2-reviews">
              {REVIEWS.map((rev) => (
                <article key={rev.author} className="v2-review">
                  <span className="d-mono d-accent" aria-label="5 out of 5 stars">
                    ★★★★★
                  </span>
                  <p style={{ fontSize: 15 }}>“{rev.quote}”</p>
                  <div style={{ marginTop: "auto" }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{rev.author}</div>
                    <div className="d-mono d-mute">{rev.item}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Slide-out Demo Bag Drawer */}
      {bagOpen && (
        <div
          className="v2-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag preview"
          onClick={() => setBagOpen(false)}
        >
          <div className="v2-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span className="d-mono d-accent">DEMO BAG</span>
                <h3 style={{ fontSize: 22, marginTop: 4 }}>Your selection ({bagCount})</h3>
              </div>
              <button
                type="button"
                className="d-btn d-btn--sm"
                onClick={() => setBagOpen(false)}
              >
                Close ×
              </button>
            </div>

            <div style={{ flex: 1 }}>
              {bagItems.length === 0 ? (
                <p className="d-mute" style={{ padding: "24px 0" }}>
                  Your demo bag is empty. Add any item from the catalogue to test the live bag
                  counter.
                </p>
              ) : (
                bagItems.map((item) => (
                  <div key={item.id} className="v2-drawer__item">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 15 }}>{item.name}</div>
                      <div className="d-mono d-mute">
                        €{item.price} × {item.qty}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <button
                        type="button"
                        className="d-btn d-btn--sm"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => adjustQty(item.id, -1)}
                      >
                        −
                      </button>
                      <span className="d-mono">{item.qty}</span>
                      <button
                        type="button"
                        className="d-btn d-btn--sm"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => adjustQty(item.id, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ borderTop: "1px solid var(--d-line)", paddingTop: 16, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16 }}>
                <span className="d-mute">Subtotal</span>
                <strong style={{ fontFamily: "var(--d-font-mono)" }}>€{bagTotal}</strong>
              </div>
              <button
                type="button"
                className="d-btn d-btn--accent"
                style={{ width: "100%" }}
                onClick={() => setCheckoutNotice(DEMO_FORM_NOTICE)}
              >
                Proceed to checkout →
              </button>
              {checkoutNotice && (
                <div className="d-notice" role="status">
                  {checkoutNotice}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__grid">
            <div style={{ display: "grid", gap: 12 }}>
              <span className="d-nav__brand">{product.name}</span>
              <p className="d-mute" style={{ fontSize: 14 }}>
                {product.tagline}. Join our list for early access to limited editions.
              </p>
              <form style={{ display: "flex", gap: 8 }} onSubmit={handleFooterForm}>
                <input
                  type="email"
                  required
                  className="d-input"
                  style={{ padding: "8px 12px", fontSize: 13 }}
                  placeholder="Email address"
                  aria-label="Newsletter email"
                />
                <button type="submit" className="d-btn d-btn--accent d-btn--sm">
                  Join
                </button>
              </form>
              {footerNotice && (
                <div className="d-notice" role="status">
                  {footerNotice}
                </div>
              )}
            </div>
            <div className="d-footer__col">
              <h4>Shop</h4>
              <ul>
                <li><a href="#shop" onClick={() => setCategory("Objects")}>Objects</a></li>
                <li><a href="#shop" onClick={() => setCategory("Textiles")}>Textiles</a></li>
                <li><a href="#shop" onClick={() => setCategory("Lighting")}>Lighting</a></li>
                <li><a href="#shop" onClick={() => setCategory("Editions")}>Editions</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Customer Care</h4>
              <ul>
                <li>Shipping & Returns</li>
                <li>Care Guides</li>
                <li>Trade Programme</li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Studio</h4>
              <ul>
                <li>hello@{product.slug}.example</li>
                <li>30-day returns</li>
                <li>Carbon-neutral delivery</li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name}</span>
            <span>Interactive e-commerce preview</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
