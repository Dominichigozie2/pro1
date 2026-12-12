import type { Metadata } from "next";
import { ContactTabs } from "@/components/site/ContactTabs";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact the PRO1. digital studio for website quotations, licensing questions, custom web development briefs or support.",
};

export default async function ContactPage(props: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await props.searchParams;
  const initialTab = tab === "custom" ? "custom" : "message";
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@pro1.studio";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "";

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="label label--dim">Contact</span>
          <h1 className="display-xl">
            Let&apos;s Talk<span className="blue">.</span>
          </h1>
          <p className="lede">
            Have a question about a website in our collection, need a custom quotation, or want to start a bespoke build?
            Reach our studio directly.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <ContactTabs initialTab={initialTab} />

          <aside style={{ display: "grid", gap: 24 }}>
            <div className="panel-box">
              <span className="label label--blue">DIRECT CHANNELS</span>
              <div style={{ display: "grid", gap: 20, marginTop: 20 }}>
                <div>
                  <span className="label label--dim">EMAIL STUDIO</span>
                  <div style={{ marginTop: 6, fontSize: 20 }}>
                    <a href={`mailto:${email}`} className="link-u">
                      {email}
                    </a>
                  </div>
                </div>

                {whatsapp && (
                  <div>
                    <span className="label label--dim">WHATSAPP DIRECT</span>
                    <div style={{ marginTop: 8 }}>
                      <a
                        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Hi PRO1. Studio — I'd like to discuss a website project.")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--sm"
                      >
                        Message on WhatsApp <span className="btn-arrow">↗</span>
                      </a>
                    </div>
                  </div>
                )}

                <div>
                  <span className="label label--dim">STUDIO HOURS</span>
                  <p className="body-s" style={{ marginTop: 6 }}>
                    Monday – Friday, 09:00 – 18:00 CET. All inquiries receive a human response within one business day.
                  </p>
                </div>
              </div>
            </div>

            <div className="panel-box">
              <span className="label label--blue">WHAT HAPPENS NEXT</span>
              <ol style={{ margin: "16px 0 0", paddingLeft: 20, display: "grid", gap: 12, color: "var(--sand-80)" }}>
                <li>We review your goals, technical needs and reference links.</li>
                <li>We advise honestly whether a ready-made package or bespoke build fits best.</li>
                <li>You receive a clear scope, fixed pricing and launch timeline.</li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
