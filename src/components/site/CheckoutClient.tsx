"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartContext";
import { formatPrice } from "@/lib/format";

export function CheckoutClient({
  stripeReady,
  initialEmail = "",
  initialName = "",
}: {
  stripeReady: boolean;
  initialEmail?: string;
  initialName?: string;
}) {
  const { items, removeItem, total } = useCart();
  const [email, setEmail] = useState(initialEmail);
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!stripeReady || items.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: name || undefined,
          items: items.map((i) => ({ productId: i.productId, packageId: i.packageId })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate Stripe checkout.");
        setLoading(false);
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError("Checkout session did not return a redirect URL.");
    } catch {
      setError("Network error while connecting to checkout.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="panel-box">
        <span className="label label--blue">EMPTY BAG</span>
        <h2 className="display-m" style={{ marginTop: 12 }}>
          No websites in your checkout bag yet.
        </h2>
        <p className="lede" style={{ marginTop: 14 }}>
          Explore the marketplace to pick a ready-made website package, or request a bespoke custom project.
        </p>
        <div className="flex gap-s wrap mt-m">
          <Link href="/websites" className="btn btn--primary">
            Explore Websites <span className="btn-arrow">→</span>
          </Link>
          <Link href="/contact?tab=custom" className="btn">
            Request a Custom Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="two-col">
      <div className="panel-box">
        <span className="label label--blue">01 / BUYER DETAILS (GUEST OR ACCOUNT)</span>
        <h2 className="display-s" style={{ marginTop: 10 }}>
          Where should we deliver your files &amp; receipt?
        </h2>

        {!stripeReady && (
          <div className="notice notice--blue mt-m" role="status">
            <div>
              <span className="label label--blue">STRIPE PAYMENT GATEWAY NOT CONFIGURED YET</span>
              <p className="body-s" style={{ marginTop: 8, color: "var(--sand-80)" }}>
                PRO1. never simulates fake payments. To activate live Stripe Checkout and webhook verification, set{" "}
                <code>STRIPE_SECRET_KEY</code> and <code>STRIPE_WEBHOOK_SECRET</code> in your server environment
                (<code>.env</code>). Alternatively, contact our studio directly for a formal invoice.
              </p>
              <Link href="/contact" className="btn btn--sm mt-s">
                Request Studio Invoice <span className="btn-arrow">→</span>
              </Link>
            </div>
          </div>
        )}

        {error && (
          <div className="notice notice--err mt-m" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCheckout} className="mt-m">
          <div className="field">
            <label htmlFor="checkout-email">
              <span>Email Address *</span>
              <span>DELIVERY &amp; RECEIPT</span>
            </label>
            <input
              id="checkout-email"
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="checkout-name">
              <span>Full Name (Optional)</span>
              <span>FOR INVOICE</span>
            </label>
            <input
              id="checkout-name"
              type="text"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="mt-m">
            <button
              type="submit"
              className="btn btn--primary btn--block"
              disabled={!stripeReady || loading}
            >
              {loading
                ? "Redirecting to Stripe Checkout…"
                : stripeReady
                  ? `Pay ${formatPrice(total)} Securely via Stripe →`
                  : "Live Checkout Unavailable (Configure Stripe)"}
            </button>
            <p className="body-s" style={{ marginTop: 14 }}>
              Payments are processed securely by Stripe. Order confirmation and file access are unlocked strictly upon
              verified server-side Stripe webhook confirmation.
            </p>
          </div>
        </form>
      </div>

      <aside className="panel-box" aria-label="Order summary">
        <span className="label label--blue">02 / ORDER SUMMARY</span>
        <ul className="cart-list mt-m">
          {items.map((item) => (
            <li key={item.packageId} className="cart-item">
              <div className="cart-item-thumb">
                <img src={item.preview} alt={item.name} />
              </div>
              <div className="cart-item-meta">
                <div className="cart-item-top">
                  <div>
                    <span className="label label--dim">{item.category}</span>
                    <h3>{item.name}</h3>
                  </div>
                  <span className="mono">{formatPrice(item.price)}</span>
                </div>
                <div className="cart-item-foot">
                  <span className="label label--blue">{item.packageName}</span>
                  <button
                    type="button"
                    className="cart-remove label"
                    onClick={() => removeItem(item.packageId)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="cart-total-row mt-m" style={{ paddingTop: 20, borderTop: "1px solid var(--sand-20)" }}>
          <span className="label label--dim">TOTAL DUE</span>
          <span className="display-s">{formatPrice(total)}</span>
        </div>
      </aside>
    </div>
  );
}
