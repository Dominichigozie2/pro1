import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CURRENCY, formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { CustomerEditForm } from "@/components/admin/CustomerEditForm";

export const metadata = {
  title: "Customer Profile",
};

type Params = Promise<{ id: string }>;

export default async function AdminCustomerDetailPage({ params }: { params: Params }) {
  await requireAdmin();

  const { id } = await params;

  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, role: true, createdAt: true } },
      orders: {
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { items: true } },
        },
      },
    },
  });

  if (!customer) notFound();

  const paidOrders = customer.orders.filter((o) => o.status === "PAID");
  const totalSpent = paidOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/customers">Customers</Link>
        <span>/</span>
        <span>{customer.email}</span>
      </div>

      <div className="adm-head">
        <div>
          <div className="adm-kicker">04 · Customer Profile</div>
          <h1 className="adm-title">{customer.name || customer.email}</h1>
          <p className="adm-subtitle adm-mono">
            {customer.email} · Created {formatDate(customer.createdAt)}
          </p>
        </div>
        <div className="adm-actions">
          <a href={`mailto:${customer.email}`} className="adm-btn adm-btn--sm">
            Email Customer ↗
          </a>
        </div>
      </div>

      <div className="adm-grid-aside">
        {/* Orders History */}
        <div className="adm-stack">
          <div className="adm-kpi-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginBottom: 0 }}>
            <div className="adm-kpi">
              <span className="adm-kpi-label">Total Spent</span>
              <span className="adm-kpi-value adm-kpi-value--blue">
                {formatPrice(totalSpent, CURRENCY)}
              </span>
              <span className="adm-kpi-sub">{paidOrders.length} paid orders</span>
            </div>
            <div className="adm-kpi">
              <span className="adm-kpi-label">All Orders</span>
              <span className="adm-kpi-value">{customer.orders.length}</span>
              <span className="adm-kpi-sub">Across all statuses</span>
            </div>
            <div className="adm-kpi">
              <span className="adm-kpi-label">Account</span>
              <span className="adm-kpi-value">{customer.user ? customer.user.role : "GUEST"}</span>
              <span className="adm-kpi-sub">
                {customer.user ? "Registered user" : "Checkout-only"}
              </span>
            </div>
          </div>

          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Orders</h2>
              <span className="adm-panel-meta">{customer.orders.length} total</span>
            </div>
            {customer.orders.length === 0 ? (
              <div className="adm-empty">This customer has no orders yet.</div>
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th className="adm-right">Items</th>
                      <th className="adm-right">Total</th>
                      <th>Payment</th>
                      <th>Fulfillment</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customer.orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <Link href={`/admin/orders/${order.id}`} className="adm-link adm-mono">
                            {order.number}
                          </Link>
                        </td>
                        <td className="adm-num adm-right">{order._count.items}</td>
                        <td className="adm-num adm-right">
                          {formatPrice(order.total, order.currency)}
                        </td>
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

        {/* Edit Form */}
        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Edit Details</h2>
          </div>
          <div className="adm-panel-body">
            <CustomerEditForm
              customer={{
                id: customer.id,
                email: customer.email,
                name: customer.name,
                phone: customer.phone,
                company: customer.company,
                notes: customer.notes,
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
