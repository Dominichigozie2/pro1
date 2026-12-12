"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

const FALLBACK_FEATURES = [
  "Structured curriculum & navigation",
  "Editorial storytelling modules",
  "Accessible, high-contrast typography",
  "Responsive layouts on every screen",
  "Built-in trust & credibility blocks",
  "Fast static & dynamic performance",
];

export function VariantMinimal({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [newsletterNotice, setNewsletterNotice] = useState<string | null>(null);

  const features = product.features.length > 0 ? product.features : FALLBACK_FEATURES;

  function handleSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNewsletterNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v1">
      <header className="d-nav">
        <div className="d-wrap d-nav__inner">
          <a href="#top" className="d-nav__brand">
            {product.name}
          </a>

          <ul className="d-nav__links">
            <li><a href="#gallery">Highlights</a></li>
            <li><a href="#about">Philosophy</a></li>
            <li><a href="#features">What’s Inside</a></li>
            <li><a href="#newsletter">Journal</a></li>
          </ul>

          <div className="d-nav__right">
            <a href="#newsletter" className="d-btn d-btn--solid d-btn--sm">
              Get started
            </a>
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
          <a href="#gallery" onClick={() => setMenuOpen(false)}>Highlights</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>Philosophy</a>
          <a href="#features" onClick={() => setMenuOpen(false)}>What’s Inside</a>
          <a href="#newsletter" onClick={() => setMenuOpen(false)}>Journal</a>
        </nav>
      </header>

      <main id="top">
        {/* Centred Minimal Hero */}
        <section className="v1-hero">
          <div className="d-wrap">
            <span className="d-mono d-accent">{product.categoryName}</span>
            <h1 className="v1-hero__title">{product.tagline}</h1>
            <p className="v1-hero__desc">{product.description}</p>
            <div className="v1-hero__actions">
              <a href="#features" className="d-btn d-btn--solid">
                Explore programme
              </a>
              <a href="#about" className="d-btn">
                Read our story
              </a>
            </div>
          </div>
        </section>

        {/* 3-Up Editorial Image Grid */}
        <section id="gallery" aria-label="Editorial showcase">
          <div className="d-wrap v1-triptych">
            {[
              {
                caption: "01 — Considered Architecture",
                sub: "Generous negative space and calm hierarchy.",
                kind: "minimal" as const,
                variant: 0,
              },
              {
                caption: "02 — Focused Experience",
                sub: "Designed for deep reading and effortless clarity.",
                kind: "minimal" as const,
                variant: 1,
              },
              {
                caption: "03 — Timeless Detail",
                sub: "Balanced typography crafted across all viewports.",
                kind: "minimal" as const,
                variant: 2,
              },
            ].map((card, i) => (
              <figure key={card.caption} className="v1-triptych__item" style={{ margin: 0 }}>
                {i === 1 ? (
                  <div className="d-mockup-frame" style={{ aspectRatio: "4 / 5" }}>
                    <img
                      src={`/mockups/${product.slug}?page=1`}
                      alt={`${product.name} editorial showcase`}
                    />
                  </div>
                ) : (
                  <DemoArt
                    kind={card.kind}
                    accent={product.accent}
                    variant={card.variant}
                    label={`PLATE 0${i + 1}`}
                    aspect="4 / 5"
                  />
                )}
                <figcaption style={{ display: "grid", gap: 4 }}>
                  <span className="d-mono">{card.caption}</span>
                  <span className="d-mute" style={{ fontSize: 14 }}>
                    {card.sub}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* About Split */}
        <section id="about" className="d-section d-section--alt">
          <div className="d-wrap v1-about">
            <div style={{ display: "grid", gap: 12 }}>
              <span className="d-mono d-accent">ABOUT {product.name.toUpperCase()}</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Quiet confidence over visual noise.
              </h2>
            </div>

            <div style={{ display: "grid", gap: 18 }}>
              <p style={{ fontSize: 18, color: "var(--d-fg)" }}>
                {product.description} Every section is measured to guide visitors naturally from
                first impression to meaningful action—without clutter or distraction.
              </p>
              <p className="d-mute" style={{ fontSize: 15 }}>
                Built with {product.pages} cohesive page layouts and a strict typographic grid,{" "}
                {product.name} adapts seamlessly whether you are welcoming new cohorts, advising
                clients, or introducing a trusted service.
              </p>

              <div className="v1-stats">
                <div>
                  <div style={{ fontFamily: "var(--d-font-display)", fontSize: 32, fontWeight: 600 }}>
                    98%
                  </div>
                  <span className="d-mono d-mute">Satisfaction</span>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--d-font-display)", fontSize: 32, fontWeight: 600 }}>
                    {product.pages}
                  </div>
                  <span className="d-mono d-mute">Core Views</span>
                </div>
                <div>
                  <div style={{ fontFamily: "var(--d-font-display)", fontSize: 32, fontWeight: 600 }}>
                    AA+
                  </div>
                  <span className="d-mono d-mute">Contrast Ready</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features List */}
        <section id="features" className="d-section">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">CAPABILITIES</span>
                <h2 className="d-head__title">Designed for everyday clarity</h2>
              </div>
              <span className="d-mono d-mute">{features.length} KEY MODULES</span>
            </div>

            <div className="v1-features">
              {features.map((item, idx) => (
                <div key={item} className="v1-feature">
                  <span className="d-mono d-accent">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 style={{ fontSize: 22, fontWeight: 500 }}>{item}</h3>
                  <p className="d-mute" style={{ fontSize: 14 }}>
                    Thoughtfully structured module ready to customise with your own photography,
                    copy and brand accent colour.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter Form */}
        <section id="newsletter" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="v1-newsletter">
              <span className="d-mono d-accent">DISPATCH</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Notes from {product.name}
              </h2>
              <p className="d-mute">
                A monthly letter covering new releases, seasonal updates and essays from our team.
                No spam, unsubscribe anytime.
              </p>

              <form className="v1-newsletter__form" onSubmit={handleSubscribe}>
                <label htmlFor="v1-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="v1-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="d-input"
                  placeholder="you@domain.com"
                />
                <button type="submit" className="d-btn d-btn--accent">
                  Subscribe
                </button>
              </form>

              {newsletterNotice && (
                <div className="d-notice" role="status">
                  {newsletterNotice}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__grid">
            <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
              <span className="d-nav__brand">{product.name}</span>
              <p className="d-mute" style={{ fontSize: 14 }}>
                {product.tagline}
              </p>
            </div>
            <div className="d-footer__col">
              <h4>Explore</h4>
              <ul>
                <li><a href="#gallery">Highlights</a></li>
                <li><a href="#about">Philosophy</a></li>
                <li><a href="#features">Modules</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Information</h4>
              <ul>
                <li><a href="#newsletter">Journal</a></li>
                <li><a href="#about">Accessibility</a></li>
                <li><a href="#newsletter">Contact</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Contact</h4>
              <ul>
                <li>hello@{product.slug}.example</li>
                <li>Mon–Fri, 09:00–17:30</li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name}</span>
            <span>Minimal editorial demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
