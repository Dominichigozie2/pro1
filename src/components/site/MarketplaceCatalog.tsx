"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CardProduct, CategoryWithCount } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

type SortKey = "featured" | "price-asc" | "price-desc" | "newest" | "name";

export function MarketplaceCatalog({
  products,
  categories,
  initialCategory = "all",
  initialQuery = "",
}: {
  products: CardProduct[];
  categories: CategoryWithCount[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "all" && p.category.slug !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q)
      );
    });

    const out = [...list];
    switch (sort) {
      case "price-asc":
        out.sort((a, b) => a.fromPrice - b.fromPrice);
        break;
      case "price-desc":
        out.sort((a, b) => b.fromPrice - a.fromPrice);
        break;
      case "newest":
        out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      case "name":
        out.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        out.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return out;
  }, [products, category, query, sort]);

  return (
    <div>
      <div className="catalog-bar">
        <input
          type="search"
          className="search-input"
          placeholder="Search websites by name, industry, style or keyword…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search websites"
        />

        <div className="catalog-sort">
          <label htmlFor="catalog-sort" className="label label--dim">
            SORT
          </label>
          <select
            id="catalog-sort"
            className="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            <option value="featured">Studio Curated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest First</option>
            <option value="name">Alphabetical (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="chips" style={{ marginBottom: 36 }} role="group" aria-label="Filter by category">
        <button
          type="button"
          className="chip"
          aria-pressed={category === "all"}
          onClick={() => setCategory("all")}
        >
          All Websites <sup>{products.length}</sup>
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className="chip"
            aria-pressed={category === cat.slug}
            onClick={() => setCategory(cat.slug)}
          >
            {cat.name.replace(" Websites", "")} <sup>{cat.count}</sup>
          </button>
        ))}
      </div>

      <div className="flex" style={{ justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <span className="label label--dim">
          {filtered.length} {filtered.length === 1 ? "WEBSITE" : "WEBSITES"} MATCHING
        </span>
        {(category !== "all" || query) && (
          <button
            type="button"
            className="label label--blue"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
          >
            RESET FILTERS ×
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="panel-box">
          <span className="label label--blue">NO EXACT MATCH</span>
          <h2 className="display-s" style={{ marginTop: 10 }}>
            Didn&apos;t find the website you imagined?
          </h2>
          <p className="lede" style={{ marginTop: 12 }}>
            Tell our studio what you need and we&apos;ll design and engineer a completely custom website for your brand.
          </p>
          <div className="flex gap-s wrap mt-m">
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
            >
              Show all websites
            </button>
            <Link href="/contact?tab=custom" className="btn btn--primary btn--sm">
              Request a Custom Website <span className="btn-arrow">→</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="editorial-grid">
          {filtered.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
