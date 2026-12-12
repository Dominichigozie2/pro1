"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ProductDetail } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartContext";
import { triggerDitherExplosion } from "./DitherCanvas";

export function PackageSelector({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const { addItem, setOpen } = useCart();
  const [selectedId, setSelectedId] = useState(product.packages[0]?.id ?? "");

  const selected = product.packages.find((p) => p.id === selectedId) ?? product.packages[0];
  if (!selected) return null;

  const buildItem = () => ({
    productId: product.id,
    packageId: selected.id,
    slug: product.slug,
    name: product.name,
    packageName: selected.name,
    price: selected.price,
    preview: product.preview,
    category: product.category.name,
  });

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerDitherExplosion(e.clientX, e.clientY, "md");
    addItem(buildItem());
  };

  const handleBuyNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    triggerDitherExplosion(e.clientX, e.clientY, "md");
    addItem(buildItem());
    setOpen(false);
    router.push("/checkout");
  };

  return (
    <aside id="packages" className="pkg-panel" aria-label="Package selection">
      <span className="label label--blue">SELECT PACKAGE</span>
      <div className="pkg-options" role="radiogroup" aria-label="Website packages">
        {product.packages.map((pkg) => {
          const isSelected = pkg.id === selected.id;
          return (
            <button
              key={pkg.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`pkg-opt ${isSelected ? "is-selected" : ""}`}
              onClick={() => setSelectedId(pkg.id)}
            >
              <div className="pkg-opt-head">
                <div>
                  <span className="label label--dim">{pkg.tier}</span>
                  <div style={{ fontWeight: 600, fontSize: 17, marginTop: 4 }}>{pkg.name}</div>
                </div>
                <strong>{formatPrice(pkg.price)}</strong>
              </div>
            </button>
          );
        })}
      </div>

      <div>
        <span className="label label--dim">INCLUDED IN {selected.name.toUpperCase()}</span>
        <ul className="inc-list">
          {selected.inclusions.map((inc) => (
            <li key={inc}>{inc}</li>
          ))}
        </ul>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 28 }}>
        <button type="button" className="btn btn--primary btn--block" onClick={handleBuyNow}>
          Purchase Now — {formatPrice(selected.price)} <span className="btn-arrow">→</span>
        </button>
        <button type="button" className="btn btn--block" onClick={handleAdd}>
          Add to Bag
        </button>
      </div>

      <p className="body-s" style={{ marginTop: 18 }}>
        Secure Stripe checkout. Guest checkout supported, or sign in to access purchases from your account at any time.
      </p>

      <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid var(--sand-12)" }}>
        <span className="label label--dim">WANT HEAVY CUSTOMIZATION?</span>
        <p className="body-s" style={{ margin: "6px 0 12px" }}>
          We can adapt this architecture or engineer a completely custom website for your brand.
        </p>
        <Link href="/contact?tab=custom" className="link-u label label--blue">
          REQUEST CUSTOM QUOTE →
        </Link>
      </div>
    </aside>
  );
}
