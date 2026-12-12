"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartContext";
import { Magnetic } from "./Magnetic";

const CENTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/websites", label: "Explore Websites" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
];

export function Navbar() {
  const pathname = usePathname();
  const { count, setOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`nav ${scrolled || menuOpen ? "is-scrolled" : ""}`}>
        <div className="container nav-inner">
          <div>
            <Link href="/" className="wordmark" aria-label="PRO1. Home">
              PRO1<span className="dot">.</span>
            </Link>
          </div>

          <nav aria-label="Primary">
            <ul className="nav-links">
              {CENTER_LINKS.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="link-u"
                      aria-current={active ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="nav-actions">
            <Link
              href="/contact"
              className="link-u nav-hide-m"
              aria-current={pathname === "/contact" ? "page" : undefined}
            >
              Contact Us
            </Link>

            <button
              type="button"
              className="nav-cart"
              onClick={() => setOpen(true)}
              aria-label={`Open bag, ${count} items`}
            >
              <span className="nav-hide-m">Bag</span>
              <span className={`nav-cart-count ${count > 0 ? "has-items" : ""}`}>{count}</span>
            </button>

            <span className="nav-hide-m">
              <Magnetic strength={0.18}>
                <Link href="/websites" className="btn btn--primary btn--sm" data-dither="sm">
                  Get Started <span className="btn-arrow">→</span>
                </Link>
              </Magnetic>
            </span>

            <button
              type="button"
              className="nav-burger"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <nav aria-label="Mobile navigation">
          <ol>
            {[
              ...CENTER_LINKS,
              { href: "/contact", label: "Contact Us" },
              { href: "/account", label: "Account" },
            ].map((item, idx) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setMenuOpen(false)}>
                  {item.label}
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mobile-menu-foot">
          <Link href="/websites" className="btn btn--primary btn--block" onClick={() => setMenuOpen(false)}>
            Explore Websites <span className="btn-arrow">→</span>
          </Link>
          <Link href="/contact?tab=custom" className="btn btn--block" onClick={() => setMenuOpen(false)}>
            Request a Custom Website
          </Link>
        </div>
      </div>
    </>
  );
}
