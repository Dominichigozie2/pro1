import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CURRENCY, formatPrice, previewFor } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { toggleArchiveProductAction } from "./actions";

export const metadata = {
  title: "Products",
};

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
  category?: string | string[];
}>;

const STATUSES = ["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"] as const;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const statusParam = typeof sp.status === "string" ? sp.status.toUpperCase() : "ALL";
  const statusFilter = (STATUSES as readonly string[]).includes(statusParam) ? statusParam : "ALL";
  const categoryFilter = typeof sp.category === "string" ? sp.category.trim() : "";

  const where = {
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(categoryFilter ? { categoryId: categoryFilter } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { slug: { contains: q } },
            { tagline: { contains: q } },
          ],
        }
      : {}),
  };

  const [products, categories, statusCounts] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        category: { select: { id: true, name: true, code: true } },
        packages: { where: { active: true }, select: { price: true } },
        _count: { select: { orderItems: true } },
      },
    }),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, code: true },
    }),
    db.product.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map(statusCounts.map((s) => [s.status, s._count._all]));
  const totalCount = statusCounts.reduce((sum, s) => sum + s._count._all, 0);

  const buildHref = (nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextStatus !== "ALL") params.set("status", nextStatus);
    if (categoryFilter) params.set("category", categoryFilter);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">01 · Catalog</div>
          <h1 className="adm-title">Products</h1>
          <p className="adm-subtitle">Manage ready-made website designs, package tiers, previews, and deliverables.</p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/categories" className="adm-btn">
            Categories
          </Link>
          <Link href="/admin/products/new" className="adm-btn adm-btn--primary">
            + New Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter products by status">
          {STATUSES.map((st) => {
            const count = st === "ALL" ? totalCount : (countMap.get(st) ?? 0);
            return (
              <Link
                key={st}
                href={buildHref(st)}
                className={`adm-tab ${statusFilter === st ? "is-active" : ""}`}
              >
                <span>{st}</span>
                <span className="adm-tab-count">{count}</span>
              </Link>
            );
          })}
        </div>

        <form method="GET" action="/admin/products" className="adm-search-form">
          {statusFilter !== "ALL" ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <select
            name="category"
            defaultValue={categoryFilter}
            aria-label="Filter by category"
            className="adm-select adm-select--sm"
            style={{ width: 190 }}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code ? `[${c.code}] ` : ""}
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, slug…"
            className="adm-input adm-input--sm"
            style={{ width: 210 }}
          />
          <button type="submit" className="adm-btn adm-btn--sm">
            Filter
          </button>
          {(q || categoryFilter || statusFilter !== "ALL") ? (
            <Link href="/admin/products" className="adm-btn adm-btn--ghost adm-btn--sm">
              Reset
            </Link>
          ) : null}
        </form>
      </div>

      {/* Products Table */}
      <section className="adm-panel">
        {products.length === 0 ? (
          <div className="adm-empty">No products match the current filters.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th className="adm-right">From</th>
                  <th className="adm-right">Sales</th>
                  <th>Flags</th>
                  <th className="adm-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const minPrice =
                    p.packages.length > 0 ? Math.min(...p.packages.map((pkg) => pkg.price)) : null;
                  const isArchived = p.status === "ARCHIVED";

                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="adm-product-cell">
                          <img src={previewFor(p)} alt={p.name} className="adm-thumb" />
                          <div>
                            <Link href={`/admin/products/${p.id}`} className="adm-link">
                              {p.name}
                            </Link>
                            <div className="adm-mono adm-dim">/{p.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="adm-mono">{p.category.code ?? "—"}</span>{" "}
                        <span className="adm-dim">{p.category.name}</span>
                      </td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="adm-num adm-right">
                        {minPrice !== null ? formatPrice(minPrice, CURRENCY) : "—"}
                      </td>
                      <td className="adm-num adm-right">{p._count.orderItems}</td>
                      <td>
                        <div className="adm-actions" style={{ gap: 4 }}>
                          {p.featured ? <span className="adm-badge adm-badge--blue">Featured</span> : null}
                          {p.showcase ? <span className="adm-badge">Showcase</span> : null}
                          {!p.featured && !p.showcase ? <span className="adm-dim">—</span> : null}
                        </div>
                      </td>
                      <td className="adm-right">
                        <div className="adm-actions" style={{ justifyContent: "flex-end" }}>
                          <Link href={`/admin/products/${p.id}`} className="adm-btn adm-btn--xs">
                            Edit
                          </Link>
                          <form action={toggleArchiveProductAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="status" value={isArchived ? "DRAFT" : "ARCHIVED"} />
                            <button type="submit" className="adm-btn adm-btn--ghost adm-btn--xs">
                              {isArchived ? "Restore" : "Archive"}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
