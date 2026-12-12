"use client";

import React, { useRef } from "react";
import Link from "next/link";
import type { CardProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartContext";
import { triggerDitherExplosion } from "./DitherCanvas";

export function ProductCard({
  product,
  variant = "standard",
}: {
  product: CardProduct;
  index?: number;
  variant?: "wide" | "tall" | "standard";
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { addItem } = useCart();

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-py * 5.5).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * 7).toFixed(2)}deg`);
  };

  const onLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const handleQuickPurchase = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!product.defaultPackageId || !product.defaultPackageName) return;
    triggerDitherExplosion(e.clientX, e.clientY, "sm");
    addItem({
      productId: product.id,
      packageId: product.defaultPackageId,
      slug: product.slug,
      name: product.name,
      packageName: product.defaultPackageName,
      price: product.fromPrice,
      preview: product.preview,
      category: product.category.name,
    });
  };

  return (
    <article className={`work-item work-item--${variant}`} data-reveal="">
      <div
        ref={frameRef}
        className="work-frame"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <Link href={`/websites/${product.slug}`} className="work-media" aria-label={`Inspect ${product.name}`}>
          <img src={product.preview} alt={`${product.name} website preview`} loading="lazy" />
        </Link>

        <div className="work-quick">
          <Link
            href={product.demoUrl || `/demo/${product.slug}`}
            target={product.demoUrl?.startsWith("http") ? "_blank" : undefined}
            rel={product.demoUrl?.startsWith("http") ? "noopener noreferrer" : undefined}
            className="btn btn--sm work-quick-btn"
          >
            View Demo <span className="btn-arrow">↗</span>
          </Link>
          {product.defaultPackageId ? (
            <button type="button" className="btn btn--primary btn--sm" onClick={handleQuickPurchase}>
              Purchase — {formatPrice(product.fromPrice)}
            </button>
          ) : (
            <Link href={`/websites/${product.slug}`} className="btn btn--primary btn--sm">
              Purchase
            </Link>
          )}
        </div>
      </div>

      <div className="work-caption">
        <div className="work-caption-row">
          <div className="work-title-group">
            <h3>
              <Link href={`/websites/${product.slug}`}>{product.name}</Link>
            </h3>
            <span className="work-cat">{product.category.name.replace(" Websites", "")}</span>
          </div>
          <span className="work-price">{formatPrice(product.fromPrice)}</span>
        </div>

        <p className="work-summary">{product.description}</p>

        <div className="work-mobile-links">
          <Link href={product.demoUrl || `/demo/${product.slug}`} className="link-u">
            View Demo ↗
          </Link>
          {product.defaultPackageId ? (
            <button type="button" className="link-u blue" onClick={handleQuickPurchase}>
              Purchase →
            </button>
          ) : (
            <Link href={`/websites/${product.slug}`} className="link-u blue">
              Details →
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
