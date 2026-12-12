"use client";

import { useState, type FormEvent } from "react";
import { DemoArt } from "./DemoArtwork";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

interface ProjectItem {
  id: string;
  title: string;
  discipline: "Architecture" | "Identity" | "Digital" | "Spatial";
  year: string;
  tileClass: string;
  aspect: string;
  summary: string;
  deliverables: string;
  variant: number;
}

const PROJECTS: ProjectItem[] = [
  {
    id: "w1",
    title: "Kunsthalle Pavilion",
    discipline: "Architecture",
    year: "2026",
    tileClass: "v7-tile--tall",
    aspect: "4 / 3",
    summary: "Exhibition monograph, spatial wayfinding and digital archive for a concrete gallery extension.",
    deliverables: "Exhibition System · Web Archive · Catalogue",
    variant: 0,
  },
  {
    id: "w2",
    title: "Kuro Sound Objects",
    discipline: "Identity",
    year: "2025",
    tileClass: "v7-tile--mid",
    aspect: "16 / 9",
    summary: "Tactile packaging, typographic system and launch film direction for an acoustic hardware maker.",
    deliverables: "Brand Identity · Packaging · Product Site",
    variant: 1,
  },
  {
    id: "w3",
    title: "Sora Botanicals",
    discipline: "Digital",
    year: "2025",
    tileClass: "v7-tile--wide",
    aspect: "16 / 10",
    summary: "Editorial commerce experience featuring halftone photography and minimalist ingredient dossiers.",
    deliverables: "Art Direction · E-commerce · Motion",
    variant: 2,
  },
  {
    id: "w4",
    title: "House on the Cliff",
    discipline: "Spatial",
    year: "2026",
    tileClass: "v7-tile--wide",
    aspect: "16 / 10",
    summary: "Architectural documentation and private monograph for a timber-and-slate coastal residence.",
    deliverables: "Monograph · Film · Interactive Plan",
    variant: 3,
  },
  {
    id: "w5",
    title: "Forma Type Foundry",
    discipline: "Digital",
    year: "2024",
    tileClass: "v7-tile--mid",
    aspect: "16 / 9",
    summary: "Interactive specimen tester and licensing storefront for a 14-family neo-grotesque catalogue.",
    deliverables: "Specimen UI · Licensing Engine",
    variant: 4,
  },
  {
    id: "w6",
    title: "Nordic Biennale 09",
    discipline: "Identity",
    year: "2025",
    tileClass: "v7-tile--tall",
    aspect: "4 / 3",
    summary: "Poster series, kinetic title sequence and bilingual programme guide across twelve city venues.",
    deliverables: "Visual Identity · Signage · Print",
    variant: 5,
  },
];

const CLIENTS = [
  { name: "Kunsthalle Nord", sector: "Cultural Institution", year: "2026" },
  { name: "Kuro Acoustics", sector: "Industrial Design", year: "2025" },
  { name: "Forma Type Foundry", sector: "Typography", year: "2025" },
  { name: "Snø & Timber Architects", sector: "Architecture", year: "2024" },
  { name: "Sora Apothecary", sector: "Hospitality & Retail", year: "2025" },
  { name: "Edition Press Zurich", sector: "Publishing", year: "2024" },
];

export function VariantPortfolio({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [discipline, setDiscipline] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string>(PROJECTS[0].id);
  const [contactNotice, setContactNotice] = useState<string | null>(null);

  const disciplines = ["All", "Architecture", "Identity", "Digital", "Spatial"];
  const visible =
    discipline === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.discipline === discipline);

  const selectedProject =
    visible.find((p) => p.id === selectedId) ?? visible[0] ?? PROJECTS[0];

  function handleContact(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setContactNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v7">
      <header className="d-nav">
        <div className="d-wrap d-nav__inner">
          <a href="#top" className="d-nav__brand">
            {product.name}
          </a>

          <ul className="d-nav__links">
            <li><a href="#work">Index</a></li>
            <li><a href="#studio">Studio</a></li>
            <li><a href="#clients">Clients</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>

          <div className="d-nav__right">
            <a href="#contact" className="d-btn d-btn--accent d-btn--sm">
              Inquire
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
          <a href="#work" onClick={() => setMenuOpen(false)}>Projects</a>
          <a href="#studio" onClick={() => setMenuOpen(false)}>Studio</a>
          <a href="#clients" onClick={() => setMenuOpen(false)}>Clients</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
      </header>

      <main id="top">
        {/* Giant Brand Headline */}
        <section className="v7-hero">
          <div className="d-wrap">
            <div className="v7-hero__top">
              <span className="d-mono d-accent">SELECTED WORK 2019—2026</span>
              <span className="d-mono d-mute">{product.tagline}</span>
            </div>
            <h1 className="v7-giant">{product.name}</h1>
          </div>
        </section>

        {/* Interactive Filterable Project Mosaic */}
        <section id="work" className="d-section d-section--flush" style={{ paddingTop: 12 }}>
          <div className="d-wrap">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 14,
                marginBottom: 24,
              }}
            >
              <div className="d-pills" role="tablist" aria-label="Filter projects by discipline">
                {disciplines.map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="tab"
                    aria-selected={discipline === d}
                    className={`d-pill${discipline === d ? " is-active" : ""}`}
                    onClick={() => setDiscipline(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <span className="d-mono d-mute">
                {visible.length} PROJECTS · CLICK ANY TILE FOR DOSSIER
              </span>
            </div>

            <div className="v7-mosaic">
              {visible.map((proj) => {
                const active = selectedProject.id === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    className={`v7-tile ${proj.tileClass}${active ? " is-selected" : ""}`}
                    onClick={() => setSelectedId(proj.id)}
                  >
                    <DemoArt
                      kind="mosaic"
                      accent={product.accent}
                      variant={proj.variant}
                      label={`${proj.discipline} · ${proj.year}`}
                      aspect={proj.aspect}
                    />
                    <div className="v7-tile__meta">
                      <strong style={{ fontFamily: "var(--d-font-display)", fontSize: 19 }}>
                        {proj.title}
                      </strong>
                      <span className="d-mono d-mute">{proj.year}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Project Dossier Preview */}
            <div className="v7-detail" aria-live="polite">
              <div style={{ display: "grid", gap: 10 }}>
                <span className="d-mono d-accent">
                  ACTIVE DOSSIER · {selectedProject.discipline.toUpperCase()} ({selectedProject.year})
                </span>
                <h2 style={{ fontSize: "clamp(24px, 3vw, 38px)" }}>{selectedProject.title}</h2>
                <p className="d-mute" style={{ fontSize: 15 }}>
                  {selectedProject.summary}
                </p>
                <span className="d-mono">{selectedProject.deliverables}</span>
              </div>
              <div className="d-mockup-frame" style={{ aspectRatio: "16 / 10" }}>
                <img
                  src={`/mockups/${product.slug}?page=${(selectedProject.variant % 3) + 1}`}
                  alt={`${selectedProject.title} preview spread`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Studio Info & Capabilities */}
        <section id="studio" className="d-section d-section--alt">
          <div className="d-wrap v1-about">
            <div style={{ display: "grid", gap: 12 }}>
              <span className="d-mono d-accent">STUDIO PROFILE</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                {product.tagline}
              </h2>
            </div>

            <div style={{ display: "grid", gap: 22 }}>
              <p style={{ fontSize: 18 }}>{product.description}</p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 14,
                  paddingTop: 14,
                  borderTop: "1px solid var(--d-line)",
                }}
              >
                {(product.features.length > 0
                  ? product.features
                  : ["Mosaic project index", "Full-bleed stories", "Filterable archive", "Press & awards"]
                ).map((cap, idx) => (
                  <div key={cap} style={{ display: "grid", gap: 4 }}>
                    <span className="d-mono d-accent">0{idx + 1}</span>
                    <span style={{ fontSize: 15 }}>{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Clients List */}
        <section id="clients" className="d-section">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">SELECTED CLIENTS</span>
                <h2 className="d-head__title">Collaborators</h2>
              </div>
              <span className="d-mono d-mute">CULTURAL & COMMERCIAL</span>
            </div>

            <div className="v7-clients">
              {CLIENTS.map((c) => (
                <div key={c.name} className="v7-client-row">
                  <strong style={{ fontFamily: "var(--d-font-display)", fontSize: 20 }}>
                    {c.name}
                  </strong>
                  <span className="v7-client-sector d-mute" style={{ fontSize: 14 }}>
                    {c.sector}
                  </span>
                  <span className="d-mono d-mute">{c.year}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="d-section d-section--alt">
          <div className="d-wrap v0-contact-grid">
            <div style={{ display: "grid", gap: 14 }}>
              <span className="d-mono d-accent">COMMISSION A PROJECT</span>
              <h2 className="d-head__title" style={{ marginTop: 0 }}>
                Let’s make something lasting.
              </h2>
              <p className="d-mute">
                Currently booking commissions for Q4 2026 and Q1 2027. Write with a brief note
                about your timeline and ambitions.
              </p>
              <span className="d-mono" style={{ paddingTop: 10 }}>
                studio@{product.slug}.example · Copenhagen & Berlin
              </span>
            </div>

            <form className="d-form" onSubmit={handleContact}>
              <div className="d-form__row">
                <div className="d-field">
                  <label htmlFor="v7-name">Name</label>
                  <input id="v7-name" className="d-input" placeholder="Freja Holm" required />
                </div>
                <div className="d-field">
                  <label htmlFor="v7-email">Email</label>
                  <input
                    id="v7-email"
                    type="email"
                    className="d-input"
                    placeholder="freja@studio.dk"
                    required
                  />
                </div>
              </div>
              <div className="d-field">
                <label htmlFor="v7-brief">Project brief</label>
                <textarea
                  id="v7-brief"
                  className="d-textarea"
                  placeholder="Discipline, rough schedule, and links..."
                />
              </div>
              <div>
                <button type="submit" className="d-btn d-btn--accent">
                  Send studio brief →
                </button>
              </div>
              {contactNotice && (
                <div className="d-notice" role="status">
                  {contactNotice}
                </div>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="d-footer">
        <div className="d-wrap">
          <div className="d-footer__bottom" style={{ borderTop: 0, paddingTop: 0 }}>
            <span>© 2026 {product.name} — Independent Design Practice</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
