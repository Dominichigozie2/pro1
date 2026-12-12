"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "./CartContext";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, open, setOpen, removeItem, total } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <>
      <div
        className={`cart-backdrop ${open ? "is-open" : ""}`}
        aria-hidden={!open}
        onClick={() => setOpen(false)}
      />
      <aside
        className={`cart-drawer ${open ? "is-open" : ""}`}
        aria-label="Shopping cart"
        aria-hidden={!open}
      >
        <div className="cart-drawer-head">
          <div>
            <span className="label label--blue">SELECTION / BAG</span>
            <h2 className="display-s" style={{ marginTop: 6 }}>
              Your Websites ({items.length})
            </h2>
          </div>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setOpen(false)}
            aria-label="Close cart"
          >
            Close ×
          </button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <p className="label label--dim">00 ITEMS SELECTED</p>
              <p className="lede" style={{ marginTop: 12 }}>
                Your collection bag is empty. Explore ready-made websites or start a custom build.
              </p>
              <div className="flex gap-s wrap mt-m">
                <Link href="/websites" className="btn btn--primary btn--sm" onClick={() => setOpen(false)}>
                  Explore Websites <span className="btn-arrow">→</span>
                </Link>
                <Link href="/contact?tab=custom" className="btn btn--sm" onClick={() => setOpen(false)}>
                  Custom Build
                </Link>
              </div>
            </div>
          ) : (
            <ul className="cart-list">
              {items.map((item) => (
                <li key={item.packageId} className="cart-item">
                  <Link href={`/websites/${item.slug}`} className="cart-item-thumb" onClick={() => setOpen(false)}>
                    <img src={item.preview} alt={item.name} />
                  </Link>
                  <div className="cart-item-meta">
                    <div className="cart-item-top">
                      <div>
                        <span className="label label--dim">{item.category}</span>
                        <h3>
                          <Link href={`/websites/${item.slug}`} onClick={() => setOpen(false)}>
                            {item.name}
                          </Link>
                        </h3>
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
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-foot">
            <div className="cart-total-row">
              <span className="label label--dim">ESTIMATED TOTAL</span>
              <span className="display-s">{formatPrice(total)}</span>
            </div>
            <p className="body-s" style={{ margin: "6px 0 18px" }}>
              Instant source access or studio onboarding verified securely via Stripe.
            </p>
            <Link
              href="/checkout"
              className="btn btn--primary btn--block"
              onClick={() => setOpen(false)}
            >
              Proceed to Checkout <span className="btn-arrow">→</span>
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
