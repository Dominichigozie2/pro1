"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ExplodedView() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [assembled, setAssembled] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--explode", "0.75");
      return;
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      end: "bottom 25%",
      scrub: true,
      onUpdate: (self) => {
        const wave = Math.sin(self.progress * Math.PI);
        el.style.setProperty("--explode", (1 - wave * 0.72).toFixed(3));
      },
    });

    return () => st.kill();
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`iso-wrap ${assembled ? "is-assembled" : ""}`}
      style={{ ["--explode" as string]: "0.95" }}
    >
      <div className="iso-stage" aria-hidden="true">
        <div className="iso-stack">
          {/* Layer 1: Architectural base surface & columns */}
          <div className="iso-sheet iso-sheet--0" style={{ ["--i" as string]: -2 }}>
            <div className="iso-cols">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          {/* Layer 2: Media & art-directed photography plate */}
          <div className="iso-sheet iso-sheet--1" style={{ ["--i" as string]: -1 }}>
            <div className="iso-photo" />
            <div className="iso-halftone" />
          </div>

          {/* Layer 3: Editorial typography sheet */}
          <div className="iso-sheet iso-sheet--2" style={{ ["--i" as string]: 0 }}>
            <div className="iso-type-mark">PRO1.</div>
            <div className="iso-type-h">Bespoke by design.</div>
            <div className="iso-type-sub" />
          </div>

          {/* Layer 4: Interactive controls & navigation */}
          <div className="iso-sheet iso-sheet--3" style={{ ["--i" as string]: 1 }}>
            <div className="iso-nav-bar">
              <span />
              <span />
              <span />
            </div>
            <div className="iso-cta-pill">Launch Project →</div>
          </div>
        </div>
      </div>

      <div className="iso-caption">
        <span className="label">Layered UI Architecture — Scroll or toggle</span>
        <button
          type="button"
          className="iso-toggle link-u"
          aria-pressed={assembled}
          onClick={() => setAssembled((v) => !v)}
        >
          {assembled ? "Separate layers" : "Assemble interface"}
        </button>
      </div>
    </div>
  );
}
