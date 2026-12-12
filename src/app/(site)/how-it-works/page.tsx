import type { Metadata } from "next";
import Link from "next/link";
import { HowItWorksSection } from "@/components/site/HowItWorksSection";
import { FinalCtaSection } from "@/components/site/FinalCtaSection";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "From discovery to deployment: how purchasing a ready-made website or commissioning a custom build works at PRO1.",
};

const FAQS = [
  {
    q: "What is the difference between Template License, Launch Package and Studio Package?",
    a: "Template License delivers the complete source files and documentation for your own developers. Launch Package adds full brand styling, content population (up to 5 pages) and live deployment by our studio. Studio Package includes bespoke layout adjustments, SEO/analytics setup, 3 revision rounds and 90 days priority support.",
  },
  {
    q: "Can I preview a website before buying?",
    a: "Yes. Every product in our catalog has an interactive live demo you can test across desktop, tablet and mobile viewports before committing.",
  },
  {
    q: "How are payments verified and when do I receive my files?",
    a: "All payments are processed securely through Stripe. As soon as Stripe confirms payment via our server-side webhook, your order page unlocks your download link and delivery instructions immediately, and a receipt is emailed to you.",
  },
  {
    q: "What if I want something completely unique that is not in the catalog?",
    a: "Use our Custom Project Request form on the homepage or Contact page. Our studio designs and engineers custom websites, interactive 3D/WebGL experiences and full-stack web apps from scratch.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="label label--dim">How It Works</span>
          <h1 className="display-xl">
            From Idea
            <br />
            to Launch<span className="blue">.</span>
          </h1>
          <p className="lede">
            Two clear paths to an extraordinary website: launch fast with a studio-crafted design from our marketplace,
            or commission a bespoke build engineered exclusively for your business.
          </p>
        </div>
      </section>

      <HowItWorksSection />

      <section className="section">
        <div className="container">
          <div className="sec-head">
            <div className="sec-head-meta">
              <span className="sec-index">FAQ</span>
              <span className="label label--dim">COMMON QUESTIONS</span>
            </div>
            <div className="sec-head-title">
              <h2 className="display-m">Clear answers, zero fine print.</h2>
            </div>
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            {FAQS.map((item, idx) => (
              <div key={item.q} className="panel-box">
                <span className="label label--blue">Q{String(idx + 1).padStart(2, "0")}</span>
                <h3 className="display-s" style={{ marginTop: 10 }}>
                  {item.q}
                </h3>
                <p className="lede" style={{ marginTop: 14, maxWidth: "68ch" }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="flex gap-s wrap mt-l">
            <Link href="/websites" className="btn btn--primary">
              Explore Websites <span className="btn-arrow">→</span>
            </Link>
            <Link href="/contact?tab=custom" className="btn">
              Start a Custom Project
            </Link>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
