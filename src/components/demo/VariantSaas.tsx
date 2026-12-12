"use client";

import { useState, type FormEvent } from "react";
import { DEMO_FORM_NOTICE, type DemoProduct } from "./types";

const DASH_VIEWS = {
  Overview: {
    kpis: [
      { label: "ACTIVE RUNS / 24H", value: "48.6k", delta: "+18.4%" },
      { label: "MEDIAN LATENCY", value: "24 ms", delta: "−31%" },
      { label: "DELIVERY SLA", value: "99.98%", delta: "Nominal" },
    ],
    points: [32, 41, 38, 52, 64, 58, 72, 69, 84, 79, 91, 96],
  },
  Pipelines: {
    kpis: [
      { label: "LIVE WORKFLOWS", value: "1,284", delta: "+12 today" },
      { label: "AVG STEP TIME", value: "140 ms", delta: "Optimal" },
      { label: "AUTO-RETRIES", value: "0.04%", delta: "Zero drops" },
    ],
    points: [45, 48, 55, 51, 63, 70, 68, 76, 82, 85, 88, 92],
  },
  Latency: {
    kpis: [
      { label: "P50 EDGE", value: "14 ms", delta: "Global" },
      { label: "P95 EDGE", value: "38 ms", delta: "−9 ms" },
      { label: "REGIONS ACTIVE", value: "36", delta: "All healthy" },
    ],
    points: [62, 58, 54, 49, 44, 42, 39, 36, 35, 32, 30, 28],
  },
  Deployments: {
    kpis: [
      { label: "DEPLOYS THIS WEEK", value: "84", delta: "100% pass" },
      { label: "ROLLBACK TIME", value: "1.2 s", delta: "Instant" },
      { label: "PREVIEW LINKS", value: "19", delta: "Active" },
    ],
    points: [22, 34, 40, 36, 48, 54, 62, 66, 74, 78, 86, 94],
  },
} as const;

type DashViewKey = keyof typeof DASH_VIEWS;

const CLIENT_LOGOS = ["KINETIC", "MONOLITH", "STRATA", "VERDANT", "NORTHSTAR", "HELIX"];

const FAQS = [
  {
    q: "How quickly can our engineering team integrate?",
    a: "Most teams connect their first production workflow in under fifteen minutes using our typed SDK or webhook triggers.",
  },
  {
    q: "Does this support regional data residency and SOC 2 compliance?",
    a: "Yes. Scale and Enterprise plans include EU/US regional pinning, audit trails, SAML SSO and automated key rotation.",
  },
  {
    q: "Can we switch between monthly and annual billing later?",
    a: "You can upgrade, downgrade or switch billing intervals at any time with automatic prorated adjustments.",
  },
  {
    q: "What happens if we exceed our monthly event quota?",
    a: "Traffic is never dropped. We notify workspace owners at 80% and 100% and meter overages transparently.",
  },
];

export function VariantSaas({ product }: { product: DemoProduct }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dashView, setDashView] = useState<DashViewKey>("Overview");
  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D");
  const [activeFeature, setActiveFeature] = useState(0);
  const [yearly, setYearly] = useState(true);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const featureTabs =
    product.features.length > 0
      ? product.features.slice(0, 5)
      : [
          "Real-time orchestration",
          "Zero-downtime releases",
          "Observability & traces",
          "Role-based governance",
          "Native integrations",
        ];

  const currentDash = DASH_VIEWS[dashView];
  const scaleFactor = range === "7D" ? 0.85 : range === "90D" ? 1.05 : 1;
  const chartPoints = currentDash.points.map((pt, i) => {
    const x = 18 + i * 56;
    const clamped = Math.min(98, Math.max(12, Math.round(pt * scaleFactor)));
    const y = 175 - clamped * 1.45;
    return { x, y };
  });
  const linePath = chartPoints
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${chartPoints[chartPoints.length - 1].x} 175 L${chartPoints[0].x} 175 Z`;

  const plans = [
    {
      name: "Starter",
      price: yearly ? 29 : 39,
      desc: "For solo builders and early launches.",
      bullets: ["100k events / month", "3 team seats", "7-day log retention", "Community support"],
      featured: false,
    },
    {
      name: "Scale",
      price: yearly ? 99 : 129,
      desc: "For growing teams shipping daily.",
      bullets: [
        "2M events / month",
        "Unlimited seats",
        "90-day traces & replay",
        "Priority Slack support",
      ],
      featured: true,
    },
    {
      name: "Enterprise",
      price: yearly ? 299 : 369,
      desc: "Dedicated clusters, SSO and SLAs.",
      bullets: ["Custom volume", "EU/US data residency", "SAML SSO & audit logs", "99.99% uptime SLA"],
      featured: false,
    },
  ];

  function handleWaitlist(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setActionNotice(DEMO_FORM_NOTICE);
  }

  return (
    <div className="v4">
      <header className="d-nav">
        <div className="d-wrap d-nav__inner">
          <a href="#top" className="d-nav__brand">
            <span
              style={{
                width: 10,
                height: 10,
                background: "var(--d-accent)",
                display: "inline-block",
              }}
              aria-hidden="true"
            />
            {product.name}
          </a>

          <ul className="d-nav__links">
            <li><a href="#features">Product</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#faq">FAQ</a></li>
          </ul>

          <div className="d-nav__right">
            <a href="#pricing" className="d-btn d-btn--accent d-btn--sm">
              Start free trial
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
          <a href="#features" onClick={() => setMenuOpen(false)}>Product</a>
          <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
        </nav>
      </header>

      <main id="top">
        {/* Hero + Glowing Interactive Dashboard */}
        <section className="v4-hero">
          <div className="v4-hero__glow" aria-hidden="true" />
          <div className="d-wrap v4-hero__inner">
            <span className="d-mono d-accent">RELEASE 4.0 · NOW GENERALLY AVAILABLE</span>
            <h1 className="v4-hero__title">{product.tagline}</h1>
            <p className="v4-hero__desc">{product.description}</p>
            <div style={{ display: "inline-flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
              <a href="#pricing" className="d-btn d-btn--accent">
                Deploy in 2 minutes →
              </a>
              <a href="#features" className="d-btn">
                Explore interactive tour
              </a>
            </div>

            {/* Interactive Dashboard UI */}
            <div className="v4-dash" aria-label="Interactive product dashboard">
              <div className="v4-dash__chrome">
                <div className="v4-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="d-mono d-mute">
                  app.{product.slug}.io / {dashView.toLowerCase()}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  {(["7D", "30D", "90D"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`d-pill${range === r ? " is-active" : ""}`}
                      style={{ padding: "4px 9px", fontSize: 10 }}
                      onClick={() => setRange(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="v4-dash__body">
                <aside className="v4-dash__sidebar" aria-label="Dashboard sections">
                  {(Object.keys(DASH_VIEWS) as DashViewKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`v4-dash__navbtn${dashView === key ? " is-active" : ""}`}
                      onClick={() => setDashView(key)}
                    >
                      {key}
                    </button>
                  ))}
                </aside>

                <div className="v4-dash__main">
                  <div className="v4-kpis">
                    {currentDash.kpis.map((kpi) => (
                      <div key={kpi.label} className="v4-kpi">
                        <span className="d-mono d-mute" style={{ fontSize: 10 }}>
                          {kpi.label}
                        </span>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                          <span className="v4-kpi__val">{kpi.value}</span>
                          <span className="d-mono d-accent">{kpi.delta}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="v4-chart">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 10,
                      }}
                    >
                      <span className="d-mono d-mute">
                        TELEMETRY · {dashView.toUpperCase()} ({range})
                      </span>
                      <span className="d-mono d-accent">LIVE STREAM</span>
                    </div>
                    <svg viewBox="0 0 656 185" style={{ width: "100%", height: "auto" }} aria-hidden="true">
                      <defs>
                        <linearGradient id="v4-area-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={product.accent} stopOpacity="0.38" />
                          <stop offset="100%" stopColor={product.accent} stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[45, 90, 135, 175].map((y) => (
                        <line
                          key={y}
                          x1="12"
                          y1={y}
                          x2="644"
                          y2={y}
                          stroke="rgba(233,228,218,0.1)"
                        />
                      ))}
                      <path d={areaPath} fill="url(#v4-area-fill)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke={product.accent}
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      {chartPoints.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={p.x}
                          cy={p.y}
                          r={idx === chartPoints.length - 1 ? 5 : 3}
                          fill={product.accent}
                        />
                      ))}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Client Logos Row */}
        <section aria-label="Trusted by engineering teams">
          <div className="d-wrap">
            <div className="v4-logos">
              {CLIENT_LOGOS.map((logo) => (
                <div key={logo} className="v4-logo">
                  {logo}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Feature Tabs */}
        <section id="features" className="d-section d-section--flush">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">ARCHITECTURE</span>
                <h2 className="d-head__title">Built for high-velocity teams</h2>
              </div>
            </div>

            <div className="v4-tabs">
              <div style={{ display: "grid", gap: 10 }} role="tablist" aria-label="Product features">
                {featureTabs.map((feat, idx) => (
                  <button
                    key={feat}
                    type="button"
                    role="tab"
                    aria-selected={activeFeature === idx}
                    className={`v4-tab-btn${activeFeature === idx ? " is-active" : ""}`}
                    onClick={() => setActiveFeature(idx)}
                  >
                    <span className="d-mono d-accent">0{idx + 1}</span>
                    <strong style={{ fontFamily: "var(--d-font-display)", fontSize: 18 }}>
                      {feat}
                    </strong>
                    <span className="d-mute" style={{ fontSize: 13 }}>
                      Inspect live telemetry, configuration and instant previews.
                    </span>
                  </button>
                ))}
              </div>

              <div className="v4-tab-panel" role="tabpanel">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="d-mono d-accent">
                    MODULE 0{activeFeature + 1} / ACTIVE
                  </span>
                  <span className="d-mono d-mute">SDK v4.0</span>
                </div>
                <h3 style={{ fontSize: 28 }}>{featureTabs[activeFeature]}</h3>
                <p className="d-mute" style={{ fontSize: 15 }}>
                  Configure {featureTabs[activeFeature].toLowerCase()} declaratively in code. Every
                  change validates in staging and ships globally with sub-30ms edge routing.
                </p>
                <pre className="v4-code">
                  <code>{`import { createClient } from "@${product.slug}/sdk";

const client = createClient({
  region: "eu-west",
  module: "${featureTabs[activeFeature].toLowerCase().replace(/[^a-z0-9]+/g, "-")}",
  retries: 3,
});

await client.deploy({ verify: true }); // ✓ ready in 180ms`}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Table with Monthly/Yearly Toggle */}
        <section id="pricing" className="d-section d-section--alt">
          <div className="d-wrap">
            <div className="d-head">
              <div>
                <span className="d-mono d-accent">PRICING</span>
                <h2 className="d-head__title">Predictable at every scale</h2>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button
                  type="button"
                  className={`d-pill${!yearly ? " is-active" : ""}`}
                  onClick={() => setYearly(false)}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  className={`d-pill${yearly ? " is-active" : ""}`}
                  onClick={() => setYearly(true)}
                >
                  Yearly · Save 20%
                </button>
              </div>
            </div>

            <div className="v4-pricing">
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`v4-plan${plan.featured ? " v4-plan--featured" : ""}`}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3 style={{ fontSize: 22 }}>{plan.name}</h3>
                    {plan.featured && <span className="d-mono d-accent">MOST POPULAR</span>}
                  </div>
                  <p className="d-mute" style={{ fontSize: 14 }}>
                    {plan.desc}
                  </p>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span
                      style={{
                        fontFamily: "var(--d-font-display)",
                        fontSize: 44,
                        fontWeight: 700,
                      }}
                    >
                      €{plan.price}
                    </span>
                    <span className="d-mono d-mute">/ mo</span>
                  </div>
                  <ul
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      display: "grid",
                      gap: 10,
                      fontSize: 14,
                    }}
                  >
                    {plan.bullets.map((b) => (
                      <li key={b}>
                        <span className="d-accent" aria-hidden="true">✓ </span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={`d-btn ${plan.featured ? "d-btn--accent" : ""}`}
                    style={{ marginTop: "auto", width: "100%" }}
                    onClick={() =>
                      setActionNotice(`Selected ${plan.name} (${yearly ? "Yearly" : "Monthly"}) — ${DEMO_FORM_NOTICE}`)
                    }
                  >
                    Choose {plan.name}
                  </button>
                </article>
              ))}
            </div>

            {actionNotice && (
              <div className="d-notice" role="status" style={{ marginTop: 22 }}>
                {actionNotice}
              </div>
            )}
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq" className="d-section">
          <div className="d-wrap">
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <span className="d-mono d-accent">QUESTIONS</span>
              <h2 className="d-head__title">Frequently asked</h2>
            </div>

            <div className="v4-faq">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="v4-faq__item">
                    <button
                      type="button"
                      className="v4-faq__q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="d-mono d-accent">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && <p className="v4-faq__a">{item.a}</p>}
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleWaitlist}
              style={{
                maxWidth: 520,
                margin: "48px auto 0",
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <label htmlFor="v4-waitlist" className="sr-only">
                Work email for early access
              </label>
              <input
                id="v4-waitlist"
                type="email"
                required
                className="d-input"
                style={{ flex: "1 1 240px" }}
                placeholder="name@company.com"
              />
              <button type="submit" className="d-btn d-btn--accent">
                Request sandbox
              </button>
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
                {product.tagline}
              </p>
            </div>
            <div className="d-footer__col">
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Capabilities</a></li>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#faq">Changelog</a></li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Developers</h4>
              <ul>
                <li>Documentation</li>
                <li>API Reference</li>
                <li>Status · 99.98%</li>
              </ul>
            </div>
            <div className="d-footer__col">
              <h4>Company</h4>
              <ul>
                <li>Security & SOC 2</li>
                <li>hello@{product.slug}.example</li>
              </ul>
            </div>
          </div>
          <div className="d-footer__bottom">
            <span>© 2026 {product.name} Inc.</span>
            <span>Interactive SaaS demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
