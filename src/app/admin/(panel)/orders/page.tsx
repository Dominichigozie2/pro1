import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = {
  title: "Orders",
};

type SearchParams = Promise<{
  status?: string | string[];
  q?: string | string[];
}>;

const ORDER_STATUSES = ["ALL", "PENDING", "PAID", "FAILED", "EXPIRED", "REFUNDED"] as const;

export default async function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const statusParam = typeof sp.status === "string" ? sp.status.toUpperCase() : "ALL";
  const statusFilter = (ORDER_STATUSES as readonly string[]).includes(statusParam)
    ? statusParam
    : "ALL";

  const where = {
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(q
      ? {
          OR: [
            { number: { contains: q } },
            { email: { contains: q } },
            { name: { contains: q } },
          ],
        }
      : {}),
  };

  const [orders, statusCounts] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { items: true } },
      },
    }),
    db.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map(statusCounts.map((s) => [s.status, s._count._all]));
  const totalCount = statusCounts.reduce((sum, s) => sum + s._count._all, 0);

  const buildHref = (nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextStatus !== "ALL") params.set("status", nextStatus);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/admin/orders?${qs}` : "/admin/orders";
  };

  return (
    <div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">03 · Commerce</div>
          <h1 className="adm-title">Orders</h1>
          <p className="adm-subtitle">
            Review marketplace purchases, Stripe payment state, and package fulfillment.
          </p>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter orders by payment status">
          {ORDER_STATUSES.map((st) => {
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

        <form method="GET" action="/admin/orders" className="adm-search-form">
          {statusFilter !== "ALL" ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Order # or email…"
            className="adm-input adm-input--sm"
            style={{ width: 220 }}
          />
          <button type="submit" className="adm-btn adm-btn--sm">
            Search
          </button>
          {(q || statusFilter !== "ALL") ? (
            <Link href="/admin/orders" className="adm-btn adm-btn--ghost adm-btn--sm">
              Reset
            </Link>
          ) : null}
        </form>
      </div>

      <section className="adm-panel">
        {orders.length === 0 ? (
          <div className="adm-empty">No orders match the current filters.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th className="adm-right">Items</th>
                  <th className="adm-right">Total</th>
                  <th>Payment</th>
                  <th>Fulfillment</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/admin/orders/${order.id}`} className="adm-link adm-mono">
                        {order.number}
                      </Link>
                    </td>
                    <td>
                      <div>{order.name || order.email}</div>
                      {order.name ? <div className="adm-mono adm-dim">{order.email}</div> : null}
                    </td>
                    <td className="adm-num adm-right">{order._count.items}</td>
                    <td className="adm-num adm-right">{formatPrice(order.total, order.currency)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>
                      <StatusBadge status={order.fulfillment} />
                    </td>
                    <td className="adm-mono adm-dim">{formatDateTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
