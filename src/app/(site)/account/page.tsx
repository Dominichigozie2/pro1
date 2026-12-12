import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime, formatPrice } from "@/lib/format";
import { LogoutButton } from "@/components/site/LogoutButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await requireUser();

  const orders = await db.order.findMany({
    where: { email: session.email.toLowerCase() },
    include: {
      items: {
        include: { product: { select: { slug: true, deliveryFile: true, deliveryInstructions: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <section className="page-hero">
        <div className="container flex" style={{ justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
          <div>
            <span className="label label--blue">CUSTOMER ACCOUNT</span>
            <h1 className="display-l">
              {session.name || session.email}
              <span className="blue">.</span>
            </h1>
            <p className="lede">{session.email}</p>
          </div>
          <div className="flex gap-s">
            {session.role === "ADMIN" && (
              <Link href="/admin" className="btn btn--primary btn--sm">
                Admin Dashboard ↗
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="label label--blue">YOUR ORDERS &amp; DELIVERABLES ({orders.length})</span>

          {orders.length === 0 ? (
            <div className="panel-box mt-m">
              <h2 className="display-s">No purchases yet.</h2>
              <p className="lede" style={{ marginTop: 10 }}>
                Orders placed with {session.email} will appear here automatically once created and verified via Stripe.
              </p>
              <Link href="/websites" className="btn btn--primary mt-m">
                Explore Websites <span className="btn-arrow">→</span>
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 24, marginTop: 24 }}>
              {orders.map((order) => {
                const isPaid = order.status === "PAID";
                return (
                  <div key={order.id} className="panel-box">
                    <div className="flex" style={{ justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                      <div>
                        <span className="label label--blue">{order.number}</span>
                        <div className="body-s" style={{ marginTop: 4 }}>
                          {formatDateTime(order.createdAt)} · Total {formatPrice(order.total, order.currency)}
                        </div>
                      </div>
                      <span
                        className={`status-pill ${isPaid ? "status-pill--ok" : order.status === "PENDING" ? "status-pill--blue" : "status-pill--err"}`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            border: "1px solid var(--sand-12)",
                            padding: 18,
                            background: "var(--charcoal)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 16,
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <strong>{item.productName}</strong>
                            <div className="label label--dim" style={{ marginTop: 4 }}>
                              {item.packageName} · {formatPrice(item.unitPrice, order.currency)}
                            </div>
                          </div>

                          <div className="flex gap-s wrap">
                            {isPaid && item.product?.deliveryFile && (
                              <a
                                href={`/api/orders/${encodeURIComponent(order.id)}/download/${encodeURIComponent(item.id)}`}
                                className="btn btn--primary btn--sm"
                              >
                                Download Files ↓
                              </a>
                            )}
                            <Link
                              href={`/checkout/success?order=${encodeURIComponent(order.id)}`}
                              className="btn btn--sm"
                            >
                              View Order Details
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
