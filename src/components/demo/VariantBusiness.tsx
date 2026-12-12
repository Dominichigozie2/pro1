"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

const DEFAULT_SERVICES = [
  {
    title: "Strategic Advisory",
    summary: "Market positioning, commercial architecture and board-level direction.",
    detail:
      "We work directly with founders and leadership teams to define clear competitive theses, sharpen market positioning and structure repeatable growth plans.",
  },
  {
    title: "Brand & Digital Systems",
    summary: "Cohesive identity frameworks engineered for longevity.",
    detail:
      "From editorial design languages to scalable component architectures, every brand touchpoint is crafted to earn immediate executive trust.",
  },
  {
    title: "Revenue & Conversion Design",
    summary: "High-intent buyer journeys built around clarity and speed.",
    detail:
      "Structured narrative flows, case-study proof points and friction-free lead qualification tailored to enterprise decision makers.",
  },
  {
    title: "Editorial & Thought Leadership",
    summary: "Research-led publications that turn expertise into authority.",
    detail:
      "Long-form briefings, quarterly reports and insights hubs designed for readability, search visibility and institutional credibility.",
  },
  {
    title: "Technical Delivery",
    summary: "Fast, accessible engineering with zero legacy bloat.",
    detail:
      "Modern front-end architecture audited for Core Web Vitals, clean semantics and effortless editorial publishing.",
  },
  {
    title: "Ongoing Partnership",
    summary: "Quarterly sprints, measurement and continuous refinement.",
    detail:
      "Dedicated senior partners supporting product launches, investor moments and expansion into new markets.",
  },
];

const CASE_STUDIES = [
  {
    id: "nordic-grid",
    client: "Kestrel Energy Partners",
    sector: "Infrastructure",
    result: "+142% Qualified RFPs",
    summary:
      "Repositioned a European grid-storage consortium ahead of its Series C raise with an editorial digital flagship.",
    page: 1,
  },
  {
    id: "veritas-legal",
    client: "Alder & Finch Advisory",
    sector: "Financial Services",
    result: "3.1× Executive Engagement",
    summary:
      "Consolidated four regional practices into a single authoritative knowledge platform and partner index.",
    page: 2,
  },
  {
    id: "solis-bio",
    client: "Solis Industrial Systems",
    sector: "Manufacturing",
    result: "€18M Pipeline Influenced",
    summary:
      "Built a multi-market corporate platform with interactive capability matrices and technical dossier downloads.",
    page: 3,
  },
];

export function VariantBusiness({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openService, setOpenService] = useState<number>(0);
  const [selectedSector, setSelectedSector] = useState<string>("All");
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const services =
    product.features.length > 0
      ? product.features.slice(0, 6).map((feat, idx) => ({
          title: feat,
          summary: DEFAULT_SERVICES[idx % DEFAULT_SERVICES.length].summary,
          detail: DEFAULT_SERVICES[idx % DEFAULT_SERVICES.length].detail,
        }))
      : DEFAULT_SERVICES;

  const sectors = ["All", "Infrastructure", "Financial Services", "Manufacturing"];
  const visibleCases =
    selectedSector === "All"
      ? CASE_STUDIES
      : CASE_STUDIES.filter((c) => c.sector === selectedSector);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v0">
      <header className="d-nav">
        <div className="d-wrap d-nav__inner">
          <a href="#top" className="d-nav__brand">
            {product.name}
            <span className="d-accent">.</span>
          </a>

          <ul className="d-nav__links">
            <li><a href="#services">Capabilities</a></li>
            <li><a href="#work">Case Studies</a></li>
            <li><a href="#metrics">Results</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>

          <div className="d-nav__right">
            <a href="#contact" className="d-btn d-btn--accent d-btn--sm">
              Start a conversation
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
          <a href="#services" onClick={() => setMenuOpen(false)}>Capabilities</a>
          <a href="#work" onClick={() => setMenuOpen(false)}>Case Studies</a>
          <a href="#metrics" onClick={() => setMenuOpen(false)}>Results</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
      </header>

      <main id="top">
        {/* Oversized Editorial Hero */}
        <section className="v0-hero">
          <div className="d-wrap v0-hero__grid">
            <div>
              <p className="d-mono d-accent">
                {product.categoryName} — EST. 2018 · EDITION 2026
              </p>
              <h1 className="v0-hero__title">{product.tagline}</h1>
              <p className="v0-hero__desc">{product.description}</p>
              <div className="v0-hero__actions">
                <a href="#contact" className="d-btn d-btn--accent">
                  Book a discovery call →
                </a>
                <a href="#work" className="d-btn">
                  View selected work
                </a>
              </div>
            </div>

            <div className="v0-hero__visual">
              <DemoArt
                kind="editorial"
                accent={product.accent}
                variant={0}
                label={`FIG. 01 — ${product.name.toUpperCase()}`}
                aspect="4 / 3"
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                <div className="d-mockup-frame" style={{ aspectRatio: "16 / 10" }}>
                  <img
                    src={`/mockups/${product.slug}?page=1`}
                    alt={`${product.name} editorial layout preview`}
                  />
                </div>
                <div
                  style={{
                    border: "1px solid var(--d-line)",
                    background: "var(--d-panel)",
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <span className="d-mono d-mute">PRACTICE BRIEF</span>
                  <strong style={{ fontSize: 18, fontFamily: "var(--d-font-display)" }}>
                    {product.pages} core page templates · Strategy to launch
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Metrics Strip */}
        <section id="metrics" aria-label="Key metrics">
          <div className="d-wrap">
            <div className="v0-metrics">
              <div className="v0-metric">
                <div className="v0-metric__val">140+</div>
                <p className="d-mono d-mute" style={{ marginTop: 8 }}>
                  Advisory Engagements
                </p>
              </div>
              <div className="v0-metric">
                <div className="v0-metric__val">€2.4B</div>
                <p className="d-mono d-mute" style={{ marginTop: 8 }}>
                  Client Value Unlocked
                </p>
              </div>
              <div className="v0-metric">
                <div className="v0-metric__val">94%</div>
                <p className="d-mono d-mute" style={{ marginTop: 8 }}>
                  Multi-Year Retention
                </p>
              </div>
              <div className="v0-metric">
                <div className="v0-metric__val">4 Wks</div>
                <p className="d-mono d-mute" style={{ marginTop: 8 }}>
                  Average First Sprint
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Services List */}
        <section id="services" className="d-section d-section--flush">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">01 / CAPABILITIES</span>
                <h2 className="d-head__title">What we deliver</h2>
              </div>
              <p className="d-mute" style={{ maxWidth: "42ch", fontSize: 15 }}>
                Select any capability below to inspect how {product.name} structures client work.
              </p>
            </div>

            <div className="v0-services">
              {services.map((svc, idx) => {
                const isOpen = openService === idx;
                return (
                  <button
                    key={svc.title}
                    type="button"
                    className={`v0-service${isOpen ? " is-open" : ""}`}
                    onClick={() => setOpenService(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span className="d-mono d-accent">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="v0-service__title">{svc.title}</span>
                    <span className="v0-service__summary d-mute" style={{ fontSize: 14 }}>
                      {svc.summary}
                    </span>
                    <span className="d-mono" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                    {isOpen && <div className="v0-service__detail">{svc.detail}</div>}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Case Studies */}
        <section id="work" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">02 / CASE STUDIES</span>
                <h2 className="d-head__title">Selected engagements</h2>
              </div>
              <div className="d-pills" role="tablist" aria-label="Filter case studies">
                {sectors.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    role="tab"
                    aria-selected={selectedSector === sec}
                    className={`d-pill${selectedSector === sec ? " is-active" : ""}`}
                    onClick={() => setSelectedSector(sec)}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>

            <div className="v0-cases">
              {visibleCases.map((item, idx) => (
                <article key={item.id} className="v0-case">
                  <DemoArt
                    kind="editorial"
                    accent={product.accent}
                    variant={idx + 1}
                    label={item.sector}
                    aspect="16 / 10"
                  />
                  <div className="v0-case__body">
                    <span className="d-mono d-accent">{item.result}</span>
                    <h3 style={{ fontSize: 22 }}>{item.client}</h3>
                    <p className="d-mute" style={{ fontSize: 14 }}>
                      {item.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonial */}
        <section className="d-section">
          <div className="d-wrap">
            <div className="v0-quote">
              <span className="d-mono d-accent">03 / CLIENT PERSPECTIVE</span>
              <blockquote>
                “{product.name} gave our leadership team a sharper story in six weeks than three
                previous agencies managed in a year. Our enterprise inbound doubled within one
                quarter.”
              </blockquote>
              <p className="d-mono d-mute">
                HELENA LINDQVIST — MANAGING PARTNER, KESTREL ENERGY PARTNERS
              </p>
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section id="contact" className="d-section d-section--alt">
          <div className="d-wrap v0-contact-grid">
            <div style={{ display: "grid", gap: 16 }}>
              <span className="d-mono d-accent">04 / NEW BUSINESS</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Ready to build with clarity?
              </h2>
              <p className="d-mute" style={{ maxWidth: "42ch" }}>
                Share a brief outline of your goals and timeline. Senior partners respond to every
                enquiry within one business day.
              </p>
              <div style={{ paddingTop: 12, display: "grid", gap: 6 }}>
                <span className="d-mono d-mute">DIRECT DESK</span>
                <span style={{ fontSize: 15 }}>hello@{product.slug}.example</span>
                <span className="d-mute" style={{ fontSize: 14 }}>
                  Dublin · London · Zurich
                </span>
              </div>
            </div>

            <form className="d-form" onSubmit={handleSubmit}>
              <div className="d-form__row">
                <div className="d-field">
                  <label htmlFor="v0-name">Full name</label>
                  <input id="v0-name" className="d-input" placeholder="Alex Morgan" required />
                </div>
                <div className="d-field">
                  <label htmlFor="v0-email">Work email</label>
                  <input
                    id="v0-email"
                    type="email"
                    className="d-input"
                    placeholder="alex@company.com"
                    required
                  />
                </div>
              </div>
              <div className="d-field">
                <label htmlFor="v0-scope">Engagement scope</label>
                <select id="v0-scope" className="d-select" defaultValue="flagship">
                  <option value="flagship">Corporate Flagship & Positioning</option>
                  <option value="advisory">Strategic Advisory Sprint</option>
                  <option value="rebrand">Brand System & Digital Launch</option>
                </select>
              </div>
              <div className="d-field">
                <label htmlFor="v0-notes">Project overview</label>
                <textarea
                  id="v0-notes"
                  className="d-textarea"
                  placeholder="Tell us about your objectives and target launch window..."
                />
              </div>
              <div>
                <button type="submit" className="d-btn d-btn--accent">
                  Send enquiry →
                </button>
              </div>
              {formNotice && (
                <div className="d-notice" role="status">
                  {formNotice}
                </div>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__grid">
            <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
              <span className="d-nav__brand">
                {product.name}
                <span className="d-accent">.</span>
              </span>
              <p className="d-mute" style={{ fontSize: 14, maxWidth: "34ch" }}>
                {product.tagline}. Independent advisory and digital practice.
              </p>
            </div>
            <div className="d-footer__col">
              <h4>Practice</h4>
              <ul>
                <li><a href="#services">Capabilities</a></li>
                <li><a href="#work">Case Studies</a></li>
                <li><a href="#metrics">Impact</a></li>
                <li><a href="#contact">Careers</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Offices</h4>
              <ul>
                <li>Dublin — Merrion Sq</li>
                <li>London — Clerkenwell</li>
                <li>Zurich — Talstrasse</li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Connect</h4>
              <ul>
                <li><a href="#contact">New Business</a></li>
                <li><a href="#contact">Press Kit</a></li>
                <li><a href="#top">Back to top ↑</a></li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name}. All rights reserved.</span>
            <span>Live template preview</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
