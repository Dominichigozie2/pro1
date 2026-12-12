"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

interface Article {
  id: string;
  category: "Culture" | "Design" | "Technology" | "Essays";
  title: string;
  excerpt: string;
  author: string;
  readTime: string;
  variant: number;
}

const ARTICLES: Article[] = [
  {
    id: "a1",
    category: "Design",
    title: "The Return of Quiet Interfaces in an Age of Notifications",
    excerpt: "Why a new generation of independent studios is trading infinite scroll for deliberate pacing and typographic calm.",
    author: "Miriam Solberg",
    readTime: "7 min read",
    variant: 0,
  },
  {
    id: "a2",
    category: "Culture",
    title: "Inside Lisbon’s Last Independent Letterpress Cooperative",
    excerpt: "Three generations of printers, two tonnes of lead type, and an unexpected surge in demand from young architects.",
    author: "Tomás Ferreira",
    readTime: "9 min read",
    variant: 1,
  },
  {
    id: "a3",
    category: "Technology",
    title: "Small Software: Building Tools That Finish Their Job",
    excerpt: "A field guide to single-purpose applications designed to respect attention rather than capture it.",
    author: "Aisha Patel",
    readTime: "6 min read",
    variant: 2,
  },
  {
    id: "a4",
    category: "Essays",
    title: "Notes on Daylight, Concrete and Public Libraries",
    excerpt: "How civic reading rooms shaped the visual language of twentieth-century modernism—and what comes after.",
    author: "Henrik Lind",
    readTime: "11 min read",
    variant: 3,
  },
  {
    id: "a5",
    category: "Design",
    title: "Paper Grain, Screen Light: Bridging Print and Digital Grids",
    excerpt: "Borrowing column rhythm, footnotes and margin notes from print journals to elevate long-form web reading.",
    author: "Clara Osei",
    readTime: "5 min read",
    variant: 4,
  },
  {
    id: "a6",
    category: "Technology",
    title: "The Infrastructure Behind Independent Publishing",
    excerpt: "How newsletters, print-on-demand editions and reader-funded archives are rebuilding literary economics.",
    author: "David Rowan",
    readTime: "8 min read",
    variant: 5,
  },
];

export function VariantMagazine({ product }: { product: DemoProduct }) {
  const [category, setCategory] = useState<string>("All");
  const [excerptOpen, setExcerptOpen] = useState(false);
  const [edition, setEdition] = useState<"digital" | "print">("digital");
  const [subNotice, setSubNotice] = useState<string | null>(null);

  const categories = ["All", "Culture", "Design", "Technology", "Essays"];
  const visibleArticles =
    category === "All" ? ARTICLES : ARTICLES.filter((a) => a.category === category);

  function handleSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v5">
      {/* Editorial Masthead */}
      <header id="top" className="v5-masthead">
        <div className="d-wrap">
          <div className="v5-masthead__meta d-mono d-mute">
            <span>VOL. XIV · ISSUE 48</span>
            <span>AUTUMN 2026 EDITION</span>
            <a href="#subscribe" className="d-accent">
              SUBSCRIBE →
            </a>
          </div>

          <h1 className="v5-masthead__wordmark">{product.name}</h1>

          <nav className="v5-indexbar" aria-label="Magazine sections">
            {categories.map((cat) => (
              <a
                key={cat}
                href="#stories"
                onClick={() => setCategory(cat)}
                style={{
                  color: category === cat ? "var(--d-accent)" : "inherit",
                  fontWeight: category === cat ? 600 : 400,
                }}
              >
                {cat === "All" ? "Issue Index" : cat}
              </a>
            ))}
            <a href="#subscribe">Newsletter</a>
          </nav>
        </div>
      </header>

      <main>
        {/* Lead Story */}
        <section>
          <div className="d-wrap v5-lead">
            <div>
              <span className="d-mono d-accent">COVER STORY · ISSUE 48</span>
              <h2 className="v5-lead__title">{product.tagline}</h2>
              <p style={{ fontSize: 18, color: "var(--d-fg-80)", marginBottom: 18 }}>
                {product.description}
              </p>
              <p className="d-mono d-mute" style={{ marginBottom: 22 }}>
                BY ELEANOR VANCE · 12 MIN READ · PHOTOGRAPHY BY STUDIO ARCHIVE
              </p>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="d-btn d-btn--solid"
                  onClick={() => setExcerptOpen((o) => !o)}
                  aria-expanded={excerptOpen}
                >
                  {excerptOpen ? "Hide opening excerpt" : "Read opening excerpt"}
                </button>
                <a href="#stories" className="d-btn">
                  Browse issue ({ARTICLES.length})
                </a>
              </div>

              {excerptOpen && (
                <div
                  style={{
                    marginTop: 22,
                    padding: 20,
                    borderLeft: "3px solid var(--d-accent)",
                    background: "var(--d-panel-2)",
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <span className="d-mono d-accent">OPENING PARAGRAPH</span>
                  <p style={{ fontSize: 15 }}>
                    “Every publication reveals its true priorities in the spaces between lines.
                    Where hurried feeds compress thought into identical cards, a deliberate layout
                    gives an argument room to breathe—and invites the reader to stay until the final
                    sentence.”
                  </p>
                </div>
              )}
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              <DemoArt
                kind="magazine"
                accent={product.accent}
                variant={1}
                label="ISSUE 48 · LEAD ESSAY"
                aspect="4 / 3"
              />
              <div className="d-mockup-frame" style={{ aspectRatio: "16 / 9" }}>
                <img
                  src={`/mockups/${product.slug}?page=1`}
                  alt={`${product.name} editorial layout spread`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Multi-column Article Grid + Issue Index Sidebar */}
        <section id="stories" className="d-section">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">IN THIS ISSUE</span>
                <h2 className="d-head__title">Dispatches & Essays</h2>
              </div>
              <div className="d-pills" role="tablist" aria-label="Filter articles">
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
            </div>

            <div className="v5-layout">
              <div className="v5-articles">
                {visibleArticles.map((art) => (
                  <article key={art.id} className="v5-article">
                    <DemoArt
                      kind="magazine"
                      accent={product.accent}
                      variant={art.variant}
                      label={art.category}
                      aspect="16 / 10"
                    />
                    <span className="d-mono d-accent">
                      {art.category} · {art.readTime}
                    </span>
                    <h3 style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.15 }}>
                      {art.title}
                    </h3>
                    <p className="d-mute" style={{ fontSize: 14 }}>
                      {art.excerpt}
                    </p>
                    <span className="d-mono d-mute">By {art.author}</span>
                  </article>
                ))}
              </div>

              <aside className="v5-sidebar" aria-label="Issue index">
                <div>
                  <span className="d-mono d-accent">ISSUE 48 INDEX</span>
                  <h3 style={{ fontSize: 22, marginTop: 8, marginBottom: 14 }}>
                    Editorial Highlights
                  </h3>
                  <ol
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      display: "grid",
                      gap: 12,
                    }}
                  >
                    {(product.features.length > 0
                      ? product.features
                      : ["Issue-based archive", "Long-form essays", "Author directories", "Subscriber editions"]
                    ).map((feat, i) => (
                      <li
                        key={feat}
                        style={{
                          paddingBottom: 10,
                          borderBottom: "1px solid var(--d-line)",
                          display: "flex",
                          gap: 12,
                          fontSize: 14,
                        }}
                      >
                        <span className="d-mono d-accent">0{i + 1}</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div
                  style={{
                    padding: 20,
                    background: "var(--d-panel)",
                    border: "1px solid var(--d-line)",
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <span className="d-mono">PRINT ARCHIVE</span>
                  <strong style={{ fontFamily: "var(--d-font-display)", fontSize: 18 }}>
                    Quarterly print editions shipped worldwide.
                  </strong>
                  <a href="#subscribe" className="d-btn d-btn--sm d-btn--solid">
                    Explore membership
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Newsletter Signup */}
        <section id="subscribe" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="v1-newsletter">
              <span className="d-mono d-accent">SUNDAY EDITION</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Read {product.name} every week
              </h2>
              <p className="d-mute">
                One curated essay, three cultural notes and complete access to our back-issue
                archive.
              </p>

              <div className="d-pills" style={{ justifyContent: "center" }}>
                <button
                  type="button"
                  className={`d-pill${edition === "digital" ? " is-active" : ""}`}
                  onClick={() => setEdition("digital")}
                >
                  Weekly Digital (Free)
                </button>
                <button
                  type="button"
                  className={`d-pill${edition === "print" ? " is-active" : ""}`}
                  onClick={() => setEdition("print")}
                >
                  Print + Archive (€64/yr)
                </button>
              </div>

              <form className="v1-newsletter__form" onSubmit={handleSubscribe}>
                <label htmlFor="v5-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="v5-email"
                  type="email"
                  required
                  className="d-input"
                  placeholder="reader@domain.com"
                />
                <button type="submit" className="d-btn d-btn--accent">
                  Subscribe
                </button>
              </form>

              {subNotice && (
                <div className="d-notice" role="status">
                  {subNotice}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__grid">
            <div style={{ display: "grid", gap: 10 }}>
              <span className="d-nav__brand">{product.name}</span>
              <p className="d-mute" style={{ fontSize: 14 }}>
                {product.tagline}. Independent print & digital quarterly.
              </p>
            </div>
            <div className="d-footer__col">
              <h4>Sections</h4>
              <ul>
                <li><a href="#stories" onClick={() => setCategory("Culture")}>Culture</a></li>
                <li><a href="#stories" onClick={() => setCategory("Design")}>Design</a></li>
                <li><a href="#stories" onClick={() => setCategory("Technology")}>Technology</a></li>
                <li><a href="#stories" onClick={() => setCategory("Essays")}>Essays</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Colophon</h4>
              <ul>
                <li>ISSN 2940-881X</li>
                <li>Published Quarterly</li>
                <li>Submissions</li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Editorial Desk</h4>
              <ul>
                <li>editors@{product.slug}.example</li>
                <li><a href="#top">Back to masthead ↑</a></li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name}</span>
            <span>Editorial magazine demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
