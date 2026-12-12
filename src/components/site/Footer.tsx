import Link from "next/link";
import type { CategoryWithCount } from "@/lib/catalog";

export function Footer({ categories }: { categories: CategoryWithCount[] }) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@pro1.studio";
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "";
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="wordmark" style={{ fontSize: 30 }}>
              PRO1<span className="dot">.</span>
            </Link>
            <p>
              Independent digital design studio and curated website marketplace. Ready-made designs crafted to launch
              fast, alongside bespoke builds made from scratch.
            </p>
          </div>

          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/websites">Explore Websites</Link></li>
              <li><Link href="/how-it-works">How It Works</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/contact">Contact Us</Link></li>
              <li><Link href="/account">Account</Link></li>
              <li><Link href="/admin">Admin</Link></li>
            </ul>
          </div>

          <div>
            <h3>Categories</h3>
            <ul>
              {categories.slice(0, 8).map((c) => (
                <li key={c.id}>
                  <Link href={`/websites?category=${encodeURIComponent(c.slug)}`}>
                    {c.name.replace(" Websites", "")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Contact</h3>
            <ul>
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
              {whatsapp && (
                <li>
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp ↗
                  </a>
                </li>
              )}
              <li style={{ color: "var(--sand-60)", marginTop: 8 }}>Monday – Friday · Worldwide</li>
            </ul>
            <h3 style={{ marginTop: 28 }}>Follow</h3>
            <ul style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              <li><a href="https://x.com" target="_blank" rel="noopener noreferrer" className="link-u">X</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="link-u">Instagram</a></li>
              <li><a href="https://dribbble.com" target="_blank" rel="noopener noreferrer" className="link-u">Dribbble</a></li>
              <li><a href="https://github.com" target="_blank" rel="noopener noreferrer" className="link-u">GitHub</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-giant" aria-hidden="true">
          PRO1<span className="dot">.</span>
        </div>

        <div className="footer-bottom label">
          <span>© {year} PRO1. All rights reserved.</span>
          <span>Digital Design &amp; Web Development</span>
        </div>
      </div>
    </footer>
  );
}
