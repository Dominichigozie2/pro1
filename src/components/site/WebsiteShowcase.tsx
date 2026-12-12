"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { CardProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export function WebsiteShowcase({ products }: { products: CardProduct[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [splitPct, setSplitPct] = useState(50);
  const railRef = useRef<HTMLDivElement | null>(null);

  const active = products[selectedIdx] ?? products[0];
  if (!active) return null;

  const secondary = products[(selectedIdx + 1) % products.length] ?? active;
  const tertiary = products[(selectedIdx + 2) % products.length] ?? active;

  const scrollRail = (dir: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: dir * Math.min(680, rail.clientWidth * 0.78), behavior: "smooth" });
  };

  return (
    <section className="section showcase-ed" aria-label="Website Showcase">
      <div className="container">
        <div className="ed-head">
          <div className="ed-head-left">
            <h2 className="display-l">
              Designed to Make
              <br />
              an Impression.
            </h2>
          </div>
          <div className="ed-head-right">
            <p className="lede">
              Every detail considered — from initial wireframes and typographic scale to responsive choreography across
              every screen.
            </p>
            <div className="showcase-tabs" role="tablist" aria-label="Select showcase preview">
              {products.slice(0, 4).map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === selectedIdx}
                  className={`ribbon-tab ${idx === selectedIdx ? "is-active" : ""}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 1. Full-bleed interactive Wireframe ↔ Finished comparison */}
        <div className="compare-spread" data-reveal="">
          <div className="compare-viewport">
            <img
              src={active.preview}
              alt={`${active.name} finished website design`}
              className="compare-img"
            />

            {/* Minimalist architectural wireframe sketch layer */}
            <div
              className="compare-wire"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              aria-hidden="true"
            >
              <div className="wire-canvas">
                <div className="wire-nav">
                  <span>{active.name}</span>
                  <div className="wire-nav-lines">
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div className="wire-body">
                  <div className="wire-col-copy">
                    <span className="wire-eyebrow" />
                    <div className="wire-h1">{active.tagline}</div>
                    <span className="wire-p" />
                    <span className="wire-p wire-p--short" />
                    <span className="wire-btn" />
                  </div>
                  <div className="wire-col-media">
                    <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="wire-x">
                      <rect x="0.5" y="0.5" width="399" height="299" fill="none" stroke="currentColor" strokeOpacity="0.28" />
                      <line x1="0" y1="0" x2="400" y2="300" stroke="currentColor" strokeOpacity="0.16" />
                      <line x1="400" y1="0" x2="0" y2="300" stroke="currentColor" strokeOpacity="0.16" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="compare-divider" style={{ left: `${splitPct}%` }} aria-hidden="true">
              <span className="compare-handle">↔</span>
            </div>

            <input
              type="range"
              min={6}
              max={94}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="compare-range"
              aria-label="Drag to compare wireframe with finished design"
            />
          </div>

          <div className="compare-foot">
            <div className="compare-foot-meta">
              <span className="label label--dim">Drag across preview · Structure to Final</span>
              <h3 className="display-s" style={{ marginTop: 6 }}>
                {active.name} — {active.category.name}
              </h3>
            </div>
            <div className="flex gap-s wrap">
              <Link href={active.demoUrl || `/demo/${active.slug}`} className="btn btn--primary btn--sm" data-dither="sm">
                Open Live Demo <span className="btn-arrow">↗</span>
              </Link>
              <Link href={`/websites/${active.slug}`} className="btn btn--sm">
                Details · {formatPrice(active.fromPrice)}
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Sculptural layered browser & mobile composition floating freely on charcoal */}
        <div className="devices-spread" data-reveal="">
          <div className="devices-copy">
            <h3 className="display-m">
              Fluid on every viewport, never shrunken down.
            </h3>
            <p className="lede" style={{ marginTop: 22 }}>
              Each website pairs desktop typography with dedicated mobile choreography, crisp touch targets and smooth
              scroll transitions.
            </p>
            <div className="flex gap-m wrap mt-m">
              <Link href={`/websites/${secondary.slug}`} className="link-u">
                Inspect {secondary.name} →
              </Link>
              <Link href={tertiary.demoUrl || `/demo/${tertiary.slug}`} className="link-u blue">
                Preview {tertiary.name} ↗
              </Link>
            </div>
          </div>

          <div className="devices-stage">
            <Link href={`/websites/${tertiary.slug}`} className="float-screen float-screen--back">
              <img src={tertiary.preview} alt={`${tertiary.name} preview`} loading="lazy" />
            </Link>
            <Link href={`/websites/${secondary.slug}`} className="float-screen float-screen--front">
              <img src={secondary.preview} alt={`${secondary.name} preview`} loading="lazy" />
            </Link>
            <Link
              href={active.demoUrl || `/demo/${active.slug}`}
              className="float-phone"
              aria-label={`Mobile live demo for ${active.name}`}
            >
              <img src={`/mockups/${active.slug}?page=1`} alt={`${active.name} mobile view`} loading="lazy" />
            </Link>
          </div>
        </div>

        {/* 3. Large-format horizontal gallery rail */}
        <div className="gallery-rail-block">
          <div className="gallery-rail-head">
            <h3 className="display-s">Selected Live Previews</h3>
            <div className="flex gap-s">
              <button
                type="button"
                className="rail-arrow"
                onClick={() => scrollRail(-1)}
                aria-label="Scroll gallery left"
              >
                ←
              </button>
              <button
                type="button"
                className="rail-arrow"
                onClick={() => scrollRail(1)}
                aria-label="Scroll gallery right"
              >
                →
              </button>
            </div>
          </div>

          <div ref={railRef} className="gallery-rail">
            {products.map((p) => (
              <div key={p.id} className="gallery-slide">
                <Link href={`/websites/${p.slug}`} className="gallery-slide-img">
                  <img src={p.preview} alt={p.name} loading="lazy" />
                </Link>
                <div className="gallery-slide-foot">
                  <div>
                    <h4>{p.name}</h4>
                    <span className="body-s">{p.tagline}</span>
                  </div>
                  <div className="flex gap-m" style={{ alignItems: "center" }}>
                    <Link href={p.demoUrl || `/demo/${p.slug}`} className="link-u blue">
                      Live Demo ↗
                    </Link>
                    <Link href={`/websites/${p.slug}`} className="link-u">
                      Explore
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
