"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    num: "01",
    title: "Discover",
    desc: "Explore our collection and find a website that matches your vision.",
  },
  {
    num: "02",
    title: "Preview",
    desc: "Explore the live demo across desktop and mobile to understand exactly what you are purchasing.",
  },
  {
    num: "03",
    title: "Purchase",
    desc: "Choose your preferred website package and complete secure checkout.",
  },
  {
    num: "04",
    title: "Launch",
    desc: "Receive your website files, deployment assistance or agreed studio delivery package.",
  },
];

const PACKAGES = [
  {
    name: "Template License",
    note: "Self-managed source handoff",
    items: [
      "Complete production source code",
      "Setup & deployment documentation",
      "Single-domain commercial license",
      "6 months of component updates",
    ],
  },
  {
    name: "Launch Package",
    note: "Configured & launched by our team",
    items: [
      "Everything in Template License",
      "Your logo, palette & typography applied",
      "Content populated for up to 5 pages",
      "Hosting setup & 30 days direct support",
    ],
  },
  {
    name: "Studio Package",
    note: "Tailored adjustments & ongoing care",
    items: [
      "Everything in Launch Package",
      "Custom layout & section refinements",
      "Technical SEO & analytics integration",
      "3 revision rounds & 90 days priority support",
    ],
  },
];

export function HowItWorksSection() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const bar = barRef.current;
    if (!wrap || !bar) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bar.style.transform = "scaleX(1)";
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 78%",
            end: "bottom 55%",
            scrub: true,
          },
        },
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <section id="how-it-works" className="section process-ed">
      <div className="container">
        <div className="ed-head">
          <div className="ed-head-left">
            <h2 className="display-l">
              From Discovery
              <br />
              to Deployment.
            </h2>
          </div>
          <div className="ed-head-right">
            <p className="lede">
              A direct path from finding a design you love to putting it live — without friction or mystery.
            </p>
          </div>
        </div>

        <div ref={wrapRef} className="ruled-timeline">
          <div className="ruled-track" aria-hidden="true">
            <div ref={barRef} className="ruled-fill" />
          </div>

          <ol className="ruled-steps">
            {STEPS.map((step, i) => (
              <li key={step.num} className="ruled-step" data-reveal="" data-delay={i * 0.06}>
                <span className="ruled-num">{step.num}</span>
                <h3 className="display-s">{step.title}</h3>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="ledger" data-reveal="">
          <div className="ledger-head">
            <span className="label label--dim">What ships with every purchase</span>
            <h3 className="display-m" style={{ marginTop: 12 }}>
              Three ways to launch.
            </h3>
          </div>

          <div className="ledger-rows">
            {PACKAGES.map((pkg) => (
              <div key={pkg.name} className="ledger-row">
                <div className="ledger-title">
                  <h4>{pkg.name}</h4>
                  <span className="body-s">{pkg.note}</span>
                </div>
                <ul className="ledger-items">
                  {pkg.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
