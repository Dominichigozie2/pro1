"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CardProduct, CategoryWithCount } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { Magnetic } from "./Magnetic";

type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

export function FeaturedCollection({
  products,
  categories,
}: {
  products: CardProduct[];
  categories: CategoryWithCount[];
}) {
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");

  const filtered = useMemo(() => {
    const base =
      selectedCat === "all"
        ? products
        : products.filter((p) => p.category.slug === selectedCat);

    const sorted = [...base];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.fromPrice - b.fromPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.fromPrice - a.fromPrice);
        break;
      case "newest":
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return sorted.slice(0, 6);
  }, [products, selectedCat, sort]);

  return (
    <section id="collection" className="section lookbook-sec">
      <div className="container">
        <div className="ed-head">
          <div className="ed-head-left">
            <h2 className="display-l">Explore the Collection.</h2>
          </div>
          <div className="ed-head-right">
            <p className="lede">
              Professionally crafted websites, ready to bring your next idea to life.
            </p>
            <div className="sort-inline">
              <label htmlFor="home-sort" className="label label--dim">
                Sort
              </label>
              <select
                id="home-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="sort-plain"
              >
                <option value="featured">Curated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Clean typographic filter ribbon — zero bulky chip walls */}
        <div className="filter-ribbon" role="group" aria-label="Filter websites by category">
          <button
            type="button"
            className={`ribbon-tab ${selectedCat === "all" ? "is-active" : ""}`}
            aria-pressed={selectedCat === "all"}
            onClick={() => setSelectedCat("all")}
          >
            All <sup>{products.length}</sup>
          </button>
          {categories
            .filter((c) => c.count > 0)
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`ribbon-tab ${selectedCat === cat.slug ? "is-active" : ""}`}
                aria-pressed={selectedCat === cat.slug}
                onClick={() => setSelectedCat(cat.slug)}
              >
                {cat.name.replace(" Websites", "")} <sup>{cat.count}</sup>
              </button>
            ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-l">
            <p className="lede">No websites in this category yet — tell us what you need and we&apos;ll craft it.</p>
          </div>
        ) : (
          <div className="lookbook-grid">
            {filtered.map((product, idx) => {
              // Staggered editorial magazine rhythm: wide / tall offset / tall / wide
              const pattern = idx % 4;
              const variant = pattern === 0 || pattern === 3 ? "wide" : "tall";
              return <ProductCard key={product.id} product={product} variant={variant} />;
            })}
          </div>
        )}

        <div className="lookbook-foot">
          <Magnetic>
            <Link href="/websites" className="btn" data-dither="sm">
              View All {products.length} Websites <span className="btn-arrow">→</span>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
