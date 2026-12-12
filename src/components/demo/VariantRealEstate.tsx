"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

interface Property {
  id: string;
  title: string;
  location: "Central District" | "Harbourfront" | "Hillside" | "Old Quarter";
  type: "Penthouse" | "Townhouse" | "Villa" | "Loft";
  price: number;
  beds: number;
  baths: number;
  area: number;
  badge: string;
  variant: number;
}

const PROPERTIES: Property[] = [
  {
    id: "r1",
    title: "The Mercer Terrace Penthouse",
    location: "Central District",
    type: "Penthouse",
    price: 1680000,
    beds: 3,
    baths: 3,
    area: 218,
    badge: "Exclusive",
    variant: 0,
  },
  {
    id: "r2",
    title: "No. 14 Georgian Townhouse",
    location: "Old Quarter",
    type: "Townhouse",
    price: 1290000,
    beds: 4,
    baths: 3,
    area: 265,
    badge: "New Listing",
    variant: 1,
  },
  {
    id: "r3",
    title: "Harbour Glass Loft",
    location: "Harbourfront",
    type: "Loft",
    price: 685000,
    beds: 2,
    baths: 2,
    area: 132,
    badge: "Waterfront",
    variant: 2,
  },
  {
    id: "r4",
    title: "Cedar Ridge Pavilion Villa",
    location: "Hillside",
    type: "Villa",
    price: 2150000,
    beds: 5,
    baths: 4,
    area: 380,
    badge: "Private",
    variant: 3,
  },
  {
    id: "r5",
    title: "Courtyard Residence 08",
    location: "Central District",
    type: "Loft",
    price: 720000,
    beds: 2,
    baths: 2,
    area: 140,
    badge: "Turnkey",
    variant: 4,
  },
  {
    id: "r6",
    title: "Quayside Limestone House",
    location: "Harbourfront",
    type: "Townhouse",
    price: 1120000,
    beds: 3,
    baths: 3,
    area: 204,
    badge: "Open Sun",
    variant: 5,
  },
];

const AGENTS = [
  {
    initials: "ER",
    name: "Eleanor Reid",
    role: "Managing Director · Prime Residential",
    territory: "Central District & Old Quarter",
    volume: "€64M sold in 2025",
  },
  {
    initials: "MT",
    name: "Marcus Thorne",
    role: "Senior Partner · Waterfront & Lofts",
    territory: "Harbourfront & Docklands",
    volume: "€48M sold in 2025",
  },
  {
    initials: "SA",
    name: "Sofia Alverez",
    role: "Private Client Advisor · Villas",
    territory: "Hillside & Coastal Estates",
    volume: "€71M sold in 2025",
  },
];

function formatEuro(n: number) {
  return `€${n.toLocaleString("en-IE")}`;
}

export function VariantRealEstate({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location, setLocation] = useState("All");
  const [propType, setPropType] = useState("All");
  const [budget, setBudget] = useState("All");
  const [savedIds, setSavedIds] = useState<string[]>(["r1"]);
  const [agentNotice, setAgentNotice] = useState<string | null>(null);
  const [valuationNotice, setValuationNotice] = useState<string | null>(null);

  const filtered = PROPERTIES.filter((p) => {
    if (location !== "All" && p.location !== location) return false;
    if (propType !== "All" && p.type !== propType) return false;
    if (budget === "under750" && p.price >= 750000) return false;
    if (budget === "mid" && (p.price < 750000 || p.price > 1500000)) return false;
    if (budget === "over1500" && p.price <= 1500000) return false;
    return true;
  });

  function toggleSaved(id: string) {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleValuation(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValuationNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v3">
      {/* Full-bleed Architectural Hero with Overlay Nav & Search */}
      <section id="top" className="v3-hero">
        <div className="v3-hero__bg">
          <DemoArt kind="architecture" accent={product.accent} variant={2} aspect="16 / 9" />
        </div>

        <header className="d-nav d-nav--overlay">
          <div className="d-wrap d-nav__inner">
            <a href="#top" className="d-nav__brand" style={{ color: "#ffffff" }}>
              {product.name}
            </a>

            <ul className="d-nav__links">
              <li><a href="#listings">Buy</a></li>
              <li><a href="#agents">Advisors</a></li>
              <li><a href="#valuation">Valuation</a></li>
            </ul>

            <div className="d-nav__right">
              <span className="d-mono" style={{ color: "#ffffff", opacity: 0.9 }}>
                Saved ({savedIds.length})
              </span>
              <a href="#valuation" className="d-btn d-btn--accent d-btn--sm">
                Sell with us
              </a>
              <button
                type="button"
                className="d-nav__toggle"
                style={{ color: "#ffffff", borderColor: "rgba(255,255,255,0.4)" }}
                aria-expanded={menuOpen}
                aria-label="Toggle navigation"
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? "×" : "≡"}
              </button>
            </div>
          </div>

          <nav className={`d-nav__mobile${menuOpen ? " is-open" : ""}`} aria-label="Mobile navigation">
            <a href="#listings" onClick={() => setMenuOpen(false)}>Featured Listings</a>
            <a href="#agents" onClick={() => setMenuOpen(false)}>Advisors</a>
            <a href="#valuation" onClick={() => setMenuOpen(false)}>Request Valuation</a>
          </nav>
        </header>

        <div className="d-wrap v3-hero__content">
          <div>
            <span className="d-mono" style={{ color: "#e9e4da" }}>
              PRIME ARCHITECTURAL BROKERAGE
            </span>
            <h1 className="v3-hero__title" style={{ marginTop: 12 }}>
              {product.tagline}
            </h1>
          </div>

          {/* Interactive Search Bar */}
          <div className="v3-search" role="search" aria-label="Filter properties">
            <div>
              <label htmlFor="v3-loc">Location</label>
              <select
                id="v3-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="All">All Locations</option>
                <option value="Central District">Central District</option>
                <option value="Harbourfront">Harbourfront</option>
                <option value="Hillside">Hillside</option>
                <option value="Old Quarter">Old Quarter</option>
              </select>
            </div>

            <div>
              <label htmlFor="v3-type">Property Type</label>
              <select
                id="v3-type"
                value={propType}
                onChange={(e) => setPropType(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Villa">Villa</option>
                <option value="Loft">Loft</option>
              </select>
            </div>

            <div>
              <label htmlFor="v3-budget">Price Range</label>
              <select
                id="v3-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                <option value="All">Any Budget</option>
                <option value="under750">Under €750,000</option>
                <option value="mid">€750,000 – €1,500,000</option>
                <option value="over1500">€1,500,000+</option>
              </select>
            </div>

            <a href="#listings" className="d-btn d-btn--accent" style={{ height: 42 }}>
              Show {filtered.length} homes
            </a>
          </div>
        </div>
      </section>

      <main>
        {/* Featured Listings */}
        <section id="listings" className="d-section d-section--flush">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">PORTFOLIO</span>
                <h2 className="d-head__title">Featured residences</h2>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span className="d-mono d-mute">
                  Showing {filtered.length} of {PROPERTIES.length}
                </span>
                {(location !== "All" || propType !== "All" || budget !== "All") && (
                  <button
                    type="button"
                    className="d-btn d-btn--sm"
                    onClick={() => {
                      setLocation("All");
                      setPropType("All");
                      setBudget("All");
                    }}
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div
                style={{
                  padding: 36,
                  border: "1px solid var(--d-line)",
                  background: "var(--d-panel-2)",
                  textAlign: "center",
                }}
              >
                <p style={{ marginBottom: 14 }}>
                  No properties match that exact filter combination.
                </p>
                <button
                  type="button"
                  className="d-btn d-btn--solid d-btn--sm"
                  onClick={() => {
                    setLocation("All");
                    setPropType("All");
                    setBudget("All");
                  }}
                >
                  View all {PROPERTIES.length} listings
                </button>
              </div>
            ) : (
              <div className="v3-listings">
                {filtered.map((prop) => {
                  const isSaved = savedIds.includes(prop.id);
                  return (
                    <article key={prop.id} className="v3-card">
                      <DemoArt
                        kind="architecture"
                        accent={product.accent}
                        variant={prop.variant}
                        label={`${prop.badge} · ${prop.type}`}
                        aspect="16 / 10"
                      />
                      <div className="v3-card__body">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                          <span className="d-mono d-mute">{prop.location}</span>
                          <button
                            type="button"
                            className="d-mono"
                            style={{
                              cursor: "pointer",
                              color: isSaved ? "var(--d-accent)" : "var(--d-mute)",
                            }}
                            onClick={() => toggleSaved(prop.id)}
                          >
                            {isSaved ? "★ Saved" : "☆ Save"}
                          </button>
                        </div>
                        <h3 style={{ fontSize: 22 }}>{prop.title}</h3>
                        <div
                          style={{
                            fontFamily: "var(--d-font-display)",
                            fontSize: 24,
                            fontWeight: 600,
                          }}
                        >
                          {formatEuro(prop.price)}
                        </div>
                        <div className="v3-card__specs">
                          <span>{prop.beds} Beds</span>
                          <span>{prop.baths} Baths</span>
                          <span>{prop.area} m²</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Agent Cards */}
        <section id="agents" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">ADVISORS</span>
                <h2 className="d-head__title">Private client team</h2>
              </div>
              <p className="d-mute" style={{ maxWidth: "40ch", fontSize: 15 }}>
                Discreet representation backed by deep neighbourhood intelligence.
              </p>
            </div>

            <div className="v3-agents">
              {AGENTS.map((agent) => (
                <article key={agent.name} className="v3-agent">
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div className="v3-agent__avatar" aria-hidden="true">
                      {agent.initials}
                    </div>
                    <div>
                      <h3 style={{ fontSize: 20 }}>{agent.name}</h3>
                      <p className="d-mute" style={{ fontSize: 13 }}>
                        {agent.role}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 4, fontSize: 14 }}>
                    <span>{agent.territory}</span>
                    <span className="d-mono d-accent">{agent.volume}</span>
                  </div>
                  <button
                    type="button"
                    className="d-btn d-btn--sm"
                    style={{ marginTop: "auto" }}
                    onClick={() =>
                      setAgentNotice(`Requested call with ${agent.name} — ${DEMO_FORM_NOTICE}`)
                    }
                  >
                    Request private viewing
                  </button>
                </article>
              ))}
            </div>

            {agentNotice && (
              <div className="d-notice" role="status" style={{ marginTop: 20 }}>
                {agentNotice}
              </div>
            )}
          </div>
        </section>

        {/* Valuation CTA */}
        <section id="valuation" className="d-section">
          <div className="d-wrap v0-contact-grid">
            <div style={{ display: "grid", gap: 14 }}>
              <span className="d-mono d-accent">VALUATION</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Considering a sale?
              </h2>
              <p className="d-mute">
                {product.description} Request a complimentary market appraisal prepared by a senior
                partner.
              </p>
              <div className="d-mockup-frame" style={{ aspectRatio: "16 / 9", marginTop: 8 }}>
                <img
                  src={`/mockups/${product.slug}?page=2`}
                  alt={`${product.name} property dossier preview`}
                />
              </div>
            </div>

            <form
              className="d-form"
              style={{
                padding: 28,
                border: "1px solid var(--d-line)",
                background: "var(--d-panel-2)",
              }}
              onSubmit={handleValuation}
            >
              <div className="d-field">
                <label htmlFor="v3-addr">Property address</label>
                <input
                  id="v3-addr"
                  className="d-input"
                  placeholder="14 Pembroke Terrace"
                  required
                />
              </div>
              <div className="d-form__row">
                <div className="d-field">
                  <label htmlFor="v3-ptype">Residence type</label>
                  <select id="v3-ptype" className="d-select" defaultValue="Townhouse">
                    <option>Townhouse</option>
                    <option>Penthouse</option>
                    <option>Villa</option>
                    <option>Loft</option>
                  </select>
                </div>
                <div className="d-field">
                  <label htmlFor="v3-beds">Bedrooms</label>
                  <select id="v3-beds" className="d-select" defaultValue="3">
                    <option value="1">1 Bedroom</option>
                    <option value="2">2 Bedrooms</option>
                    <option value="3">3 Bedrooms</option>
                    <option value="4+">4+ Bedrooms</option>
                  </select>
                </div>
              </div>
              <div className="d-field">
                <label htmlFor="v3-email">Your email</label>
                <input
                  id="v3-email"
                  type="email"
                  className="d-input"
                  placeholder="owner@domain.com"
                  required
                />
              </div>
              <button type="submit" className="d-btn d-btn--solid">
                Request confidential valuation →
              </button>
              {valuationNotice && (
                <div className="d-notice" role="status">
                  {valuationNotice}
                </div>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__grid">
            <div style={{ display: "grid", gap: 10 }}>
              <span className="d-nav__brand">{product.name}</span>
              <p className="d-mute" style={{ fontSize: 14 }}>
                {product.tagline}. Architectural homes & private advisory.
              </p>
            </div>
            <div className="d-footer__col">
              <h4>Districts</h4>
              <ul>
                <li>Central District</li>
                <li>Harbourfront</li>
                <li>Hillside</li>
                <li>Old Quarter</li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Services</h4>
              <ul>
                <li><a href="#listings">Private Sales</a></li>
                <li><a href="#valuation">Valuations</a></li>
                <li><a href="#agents">Buyer Representation</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Office</h4>
              <ul>
                <li>22 Fitzwilliam Row</li>
                <li>advisors@{product.slug}.example</li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name}</span>
            <span>Real estate demo experience</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
