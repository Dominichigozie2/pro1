import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime, formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { OrderFulfillmentForm } from "@/components/admin/OrderFulfillmentForm";

export const metadata = {
  title: "Order Detail",
};

type Params = Promise<{ id: string }>;

export default async function AdminOrderDetailPage({ params }: { params: Params }) {
  await requireAdmin();

  const { id } = await params;

  const order = await db.order.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, email: true, name: true, company: true } },
      items: {
        include: {
          product: { select: { id: true, slug: true } },
        },
      },
    },
  });

  if (!order) notFound();

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/orders">Orders</Link>
        <span>/</span>
        <span>{order.number}</span>
      </div>

      <div className="adm-head">
        <div>
          <div className="adm-kicker">03 · Order Detail</div>
          <h1 className="adm-title adm-mono">{order.number}</h1>
          <p className="adm-subtitle">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="adm-actions">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.fulfillment} />
        </div>
      </div>

      <div className="adm-grid-aside">
        <div className="adm-stack">
          {/* Items */}
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Line Items</h2>
              <span className="adm-panel-meta">
                {order.items.length} {order.items.length === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Package</th>
                    <th className="adm-right">Unit Price</th>
                    <th className="adm-right">Qty</th>
                    <th className="adm-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.product ? (
                          <Link href={`/admin/products/${item.product.id}`} className="adm-link">
                            {item.productName}
                          </Link>
                        ) : (
                          <span>{item.productName}</span>
                        )}
                      </td>
                      <td className="adm-mono">{item.packageName}</td>
                      <td className="adm-num adm-right">
                        {formatPrice(item.unitPrice, order.currency)}
                      </td>
                      <td className="adm-num adm-right">{item.quantity}</td>
                      <td className="adm-num adm-right">
                        {formatPrice(item.unitPrice * item.quantity, order.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} className="adm-right adm-mono" style={{ paddingTop: 14, color: "var(--adm-text-dim)" }}>
                      ORDER TOTAL ({order.currency.toUpperCase()})
                    </td>
                    <td
                      className="adm-num adm-right"
                      style={{ paddingTop: 14, fontSize: 16, fontWeight: 600, color: "var(--adm-text-strong)" }}
                    >
                      {formatPrice(order.total, order.currency)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Payment Details (Read-Only) */}
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Payment &amp; Stripe Metadata</h2>
              <span className="adm-badge adm-badge--muted">Read-Only</span>
            </div>
            <div className="adm-panel-body adm-stack" style={{ gap: 16 }}>
              <div className="adm-alert adm-alert--info">
                <span>
                  Payment status is authoritative from Stripe webhooks only and cannot be manually
                  overridden in the admin panel.
                </span>
              </div>

              <dl className="adm-dl">
                <div>
                  <dt>Payment Status</dt>
                  <dd>
                    <StatusBadge status={order.status} />
                  </dd>
                </div>
                <div>
                  <dt>Paid At</dt>
                  <dd className="adm-mono">{order.paidAt ? formatDateTime(order.paidAt) : "—"}</dd>
                </div>
                <div>
                  <dt>Stripe Checkout Session ID</dt>
                  <dd className="adm-mono">{order.stripeSessionId || "—"}</dd>
                </div>
                <div>
                  <dt>Stripe Payment Intent ID</dt>
                  <dd className="adm-mono">{order.stripePaymentIntentId || "—"}</dd>
                </div>
                <div>
                  <dt>Currency</dt>
                  <dd className="adm-mono">{order.currency.toUpperCase()}</dd>
                </div>
                <div>
                  <dt>Last Updated</dt>
                  <dd className="adm-mono">{formatDateTime(order.updatedAt)}</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>

        {/* Sidebar: Customer + Fulfillment */}
        <div className="adm-stack">
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Customer</h2>
              {order.customer ? (
                <Link href={`/admin/customers/${order.customer.id}`} className="adm-panel-meta adm-link">
                  View profile →
                </Link>
              ) : null}
            </div>
            <div className="adm-panel-body">
              <dl className="adm-dl adm-dl--1">
                <div>
                  <dt>Name</dt>
                  <dd>{order.customer?.name || order.name || "—"}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd className="adm-mono">
                    <a href={`mailto:${order.email}`} className="adm-link">
                      {order.email}
                    </a>
                  </dd>
                </div>
                {order.customer?.company ? (
                  <div>
                    <dt>Company</dt>
                    <dd>{order.customer.company}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Fulfillment &amp; Notes</h2>
            </div>
            <div className="adm-panel-body">
              <OrderFulfillmentForm
                orderId={order.id}
                fulfillment={order.fulfillment}
                adminNotes={order.adminNotes}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
