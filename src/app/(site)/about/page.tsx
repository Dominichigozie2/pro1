import type { Metadata } from "next";
import Link from "next/link";
import { WhyChooseUsSection } from "@/components/site/WhyChooseUsSection";
import { FinalCtaSection } from "@/components/site/FinalCtaSection";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "PRO1. combines an experimental digital design studio with a curated marketplace of production-engineered websites.",
};

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="label label--dim">About PRO1.</span>
          <h1 className="display-xl">
            Crafted Like
            <br />
            An Exhibition<span className="blue">.</span>
          </h1>
          <p className="lede">
            PRO1. was created to close the gap between generic, lifeless website templates and six-month agency
            retainers. Every interface we ship — ready-made or bespoke — carries the same editorial rigor and
            engineering depth.
          </p>
        </div>
      </section>

      <section className="section" style={{ borderBottom: "1px solid var(--sand-12)" }}>
        <div className="container two-col">
          <div>
            <span className="label label--blue">OUR PHILOSOPHY</span>
            <h2 className="display-m" style={{ marginTop: 12 }}>
              Two offerings. One uncompromising standard.
            </h2>
          </div>

          <div style={{ display: "grid", gap: 24 }}>
            <p className="lede" style={{ maxWidth: "56ch" }}>
              Too many businesses settle for forgettable templates that look identical to their competitors, while
              others burn months waiting for custom builds that miss the mark.
            </p>
            <p className="body-s" style={{ fontSize: 16, color: "var(--sand-80)" }}>
              At PRO1., our designers and creative technologists craft a curated collection of ready-made websites with
              bold typography, intentional motion and clean modern code — alongside a dedicated bespoke studio for teams
              building something entirely new.
            </p>

            <div className="flex gap-m wrap" style={{ paddingTop: 24, borderTop: "1px solid var(--sand-12)" }}>
              <div>
                <span className="label label--blue">DISCIPLINES</span>
                <div className="display-s" style={{ marginTop: 6 }}>10+</div>
              </div>
              <div>
                <span className="label label--blue">ARCHITECTURE</span>
                <div className="display-s" style={{ marginTop: 6 }}>Next.js + WebGL</div>
              </div>
              <div>
                <span className="label label--blue">OWNERSHIP</span>
                <div className="display-s" style={{ marginTop: 6 }}>100% Source</div>
              </div>
            </div>

            <div className="flex gap-s wrap">
              <Link href="/websites" className="btn btn--primary">
                Explore Websites <span className="btn-arrow">→</span>
              </Link>
              <Link href="/contact?tab=custom" className="btn">
                Commission Custom Work
              </Link>
            </div>
          </div>
        </div>
      </section>

      <WhyChooseUsSection />
      <FinalCtaSection />
    </>
  );
}
