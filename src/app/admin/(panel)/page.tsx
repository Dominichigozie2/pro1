import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CURRENCY, formatDate, formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = {
  title: "Dashboard",
};

function dayKey(d: Date) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default async function AdminDashboardPage() {
  await requireAdmin();

  const now = new Date();
  const thirtyDaysAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29));

  const [
    paidAgg,
    pendingOrdersCount,
    publishedProductsCount,
    totalProductsCount,
    newRequestsCount,
    newMessagesCount,
    paidOrdersLast30,
    recentOrders,
    recentRequests,
    paidOrderItems,
  ] = await Promise.all([
    db.order.aggregate({
      where: { status: "PAID" },
      _sum: { total: true },
      _count: { _all: true },
    }),
    db.order.count({ where: { status: "PENDING" } }),
    db.product.count({ where: { status: "PUBLISHED" } }),
    db.product.count(),
    db.customRequest.count({ where: { status: "NEW" } }),
    db.contactMessage.count({ where: { status: "NEW" } }),
    db.order.findMany({
      where: {
        status: "PAID",
        OR: [{ paidAt: { gte: thirtyDaysAgo } }, { paidAt: null, createdAt: { gte: thirtyDaysAgo } }],
      },
      select: { total: true, paidAt: true, createdAt: true },
    }),
    db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { _count: { select: { items: true } } },
    }),
    db.customRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    db.orderItem.findMany({
      where: { order: { status: "PAID" } },
      select: {
        productId: true,
        productName: true,
        unitPrice: true,
        quantity: true,
      },
    }),
  ]);

  const totalRevenue = paidAgg._sum.total ?? 0;
  const paidOrdersCount = paidAgg._count._all;

  // Build 30-day series
  const dailyMap = new Map<string, { revenue: number; count: number }>();
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo);
    d.setUTCDate(thirtyDaysAgo.getUTCDate() + i);
    dailyMap.set(dayKey(d), { revenue: 0, count: 0 });
  }
  for (const order of paidOrdersLast30) {
    const k = dayKey(order.paidAt ?? order.createdAt);
    const slot = dailyMap.get(k);
    if (slot) {
      slot.revenue += order.total;
      slot.count += 1;
    }
  }
  const series = Array.from(dailyMap.entries()).map(([date, v]) => ({
    date,
    revenue: v.revenue,
    count: v.count,
  }));
  const maxDayRevenue = Math.max(...series.map((s) => s.revenue), 1);
  const revenue30d = series.reduce((sum, s) => sum + s.revenue, 0);
  const orders30d = series.reduce((sum, s) => sum + s.count, 0);

  // Aggregate top-selling products
  const topMap = new Map<string, { productId: string | null; name: string; units: number; revenue: number }>();
  for (const item of paidOrderItems) {
    const key = item.productId ?? `deleted:${item.productName}`;
    const existing = topMap.get(key);
    const lineRev = item.unitPrice * item.quantity;
    if (existing) {
      existing.units += item.quantity;
      existing.revenue += lineRev;
    } else {
      topMap.set(key, {
        productId: item.productId,
        name: item.productName,
        units: item.quantity,
        revenue: lineRev,
      });
    }
  }
  const topProducts = Array.from(topMap.values())
    .sort((a, b) => b.revenue - a.revenue || b.units - a.units)
    .slice(0, 6);

  return (
    <div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">00 · Studio Overview</div>
          <h1 className="adm-title">Dashboard</h1>
          <p className="adm-subtitle">Live revenue, catalog inventory, orders, and client pipeline.</p>
        </div>
        <div className="adm-actions">
          <Link href="/admin/products/new" className="adm-btn adm-btn--primary">
            + New Product
          </Link>
          <Link href="/admin/orders" className="adm-btn">
            All Orders
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="adm-kpi-grid" aria-label="Key metrics">
        <div className="adm-kpi">
          <span className="adm-kpi-label">Total Revenue</span>
          <span className="adm-kpi-value adm-kpi-value--blue">{formatPrice(totalRevenue, CURRENCY)}</span>
          <span className="adm-kpi-sub">Paid orders only</span>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Paid Orders</span>
          <span className="adm-kpi-value">{paidOrdersCount}</span>
          <span className="adm-kpi-sub">{orders30d} in last 30d</span>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Pending Orders</span>
          <span className="adm-kpi-value">{pendingOrdersCount}</span>
          <span className="adm-kpi-sub">Awaiting payment</span>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Published Products</span>
          <span className="adm-kpi-value">{publishedProductsCount}</span>
          <span className="adm-kpi-sub">{totalProductsCount} total in catalog</span>
        </div>
        <Link href="/admin/requests?status=NEW" className="adm-kpi">
          <span className="adm-kpi-label">New Requests</span>
          <span className={`adm-kpi-value ${newRequestsCount > 0 ? "adm-kpi-value--blue" : ""}`}>
            {newRequestsCount}
          </span>
          <span className="adm-kpi-sub">Custom briefs</span>
        </Link>
        <Link href="/admin/messages?status=NEW" className="adm-kpi">
          <span className="adm-kpi-label">New Messages</span>
          <span className={`adm-kpi-value ${newMessagesCount > 0 ? "adm-kpi-value--blue" : ""}`}>
            {newMessagesCount}
          </span>
          <span className="adm-kpi-sub">Unread contact</span>
        </Link>
      </section>

      {/* 30-day revenue chart + top products */}
      <div className="adm-grid-aside" style={{ marginBottom: 20 }}>
        <section className="adm-panel">
          <div className="adm-panel-head">
            <div>
              <h2 className="adm-panel-title">Revenue — Last 30 Days</h2>
              <div className="adm-panel-meta">
                {formatPrice(revenue30d, CURRENCY)} across {orders30d} paid {orders30d === 1 ? "order" : "orders"}
              </div>
            </div>
            <span className="adm-panel-meta">Peak: {formatPrice(revenue30d > 0 ? maxDayRevenue : 0, CURRENCY)}/day</span>
          </div>

          <div className="adm-chart-wrap">
            <div className="adm-chart-bars" role="img" aria-label="Daily paid revenue over the last 30 days">
              {series.map((point) => {
                const pct = point.revenue > 0 ? Math.max(4, Math.round((point.revenue / maxDayRevenue) * 100)) : 0;
                return (
                  <div
                    key={point.date}
                    className="adm-chart-col"
                    title={`${point.date}: ${formatPrice(point.revenue, CURRENCY)} (${point.count} ${point.count === 1 ? "order" : "orders"})`}
                  >
                    <div
                      className={`adm-chart-bar ${point.revenue === 0 ? "adm-chart-bar--zero" : ""}`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div className="adm-chart-axis">
              <span>{series[0]?.date}</span>
              <span>{series[14]?.date}</span>
              <span>{series[series.length - 1]?.date}</span>
            </div>
          </div>
        </section>

        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Top-Selling Products</h2>
            <Link href="/admin/products" className="adm-panel-meta adm-link">
              Catalog →
            </Link>
          </div>
          {topProducts.length === 0 ? (
            <div className="adm-empty">No paid order items recorded yet.</div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="adm-right">Sold</th>
                    <th className="adm-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p) => (
                    <tr key={p.productId ?? p.name}>
                      <td>
                        {p.productId ? (
                          <Link href={`/admin/products/${p.productId}`} className="adm-link">
                            {p.name}
                          </Link>
                        ) : (
                          <span>{p.name}</span>
                        )}
                      </td>
                      <td className="adm-num adm-right">{p.units}</td>
                      <td className="adm-num adm-right">{formatPrice(p.revenue, CURRENCY)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Recent Orders & Recent Custom Requests */}
      <div className="adm-grid-2">
        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Recent Orders</h2>
            <Link href="/admin/orders" className="adm-panel-meta adm-link">
              View all →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="adm-empty">No orders yet.</div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th className="adm-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.id}`} className="adm-link adm-mono">
                          {order.number}
                        </Link>
                        <div className="adm-dim">{formatDate(order.createdAt)}</div>
                      </td>
                      <td>
                        <div>{order.name || order.email}</div>
                        {order.name ? <div className="adm-dim adm-mono">{order.email}</div> : null}
                      </td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="adm-num adm-right">{formatPrice(order.total, order.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Recent Custom Requests</h2>
            <Link href="/admin/requests" className="adm-panel-meta adm-link">
              View all →
            </Link>
          </div>
          {recentRequests.length === 0 ? (
            <div className="adm-empty">No custom requests yet.</div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Project</th>
                    <th>Budget</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRequests.map((req) => (
                    <tr key={req.id}>
                      <td>
                        <Link href={`/admin/requests/${req.id}`} className="adm-link">
                          {req.fullName}
                        </Link>
                        <div className="adm-dim">{formatDate(req.createdAt)}</div>
                      </td>
                      <td>
                        <div>{req.websiteType}</div>
                        {req.businessName ? <div className="adm-dim">{req.businessName}</div> : null}
                      </td>
                      <td className="adm-mono">{req.budget}</td>
                      <td>
                        <StatusBadge status={req.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
