"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDateTime, formatPrice } from "@/lib/format";
import { useCart } from "./CartContext";

type OrderItemView = {
  id: string;
  productName: string;
  packageName: string;
  unitPrice: number;
  quantity: number;
  slug: string | null;
  hasDownload: boolean;
  deliveryInstructions: string | null;
};

export type OrderView = {
  id: string;
  number: string;
  status: string;
  fulfillment: string;
  currency: string;
  total: number;
  paidAt: string | null;
  createdAt: string;
  items: OrderItemView[];
};

export function OrderStatusClient({
  initialOrder,
  token,
}: {
  initialOrder: OrderView;
  token: string;
}) {
  const [order, setOrder] = useState<OrderView>(initialOrder);
  const { clear } = useCart();

  // Clear local cart once server confirms PAID
  useEffect(() => {
    if (order.status === "PAID") {
      clear();
    }
  }, [order.status, clear]);

  // Poll server cleanly while webhook confirmation is still in flight
  useEffect(() => {
    if (order.status !== "PENDING") return;
    let active = true;
    let attempts = 0;

    const poll = async () => {
      if (!active || attempts >= 20) return;
      attempts += 1;
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}?token=${encodeURIComponent(token)}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const next = (await res.json()) as OrderView;
          if (active) setOrder(next);
          if (next.status !== "PENDING") return;
        }
      } catch {
        // retry silently
      }
      if (active) window.setTimeout(poll, 3000);
    };

    const id = window.setTimeout(poll, 2500);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [order.id, order.status, token]);

  const isPaid = order.status === "PAID";
  const isPending = order.status === "PENDING";

  return (
    <div className="panel-box">
      <div className="flex" style={{ justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <span className="label label--blue">ORDER {order.number}</span>
          <h2 className="display-m" style={{ marginTop: 10 }}>
            {isPaid
              ? "Payment Verified."
              : isPending
                ? "Awaiting Payment Verification…"
                : `Order Status: ${order.status}`}
          </h2>
        </div>

        <span
          className={`status-pill ${isPaid ? "status-pill--ok" : isPending ? "status-pill--blue" : "status-pill--err"}`}
        >
          {order.status}
        </span>
      </div>

      {isPending && (
        <div className="notice notice--blue mt-m">
          <div>
            <span className="label label--blue">VERIFYING WITH STRIPE WEBHOOK</span>
            <p className="body-s" style={{ marginTop: 6, color: "var(--sand-80)" }}>
              We only unlock website files once Stripe confirms the payment via our server-side webhook. This page
              checks automatically — keep this link bookmarked if you return later.
            </p>
          </div>
        </div>
      )}

      {!isPaid && !isPending && (
        <div className="notice notice--err mt-m">
          <span>
            This order has not been paid ({order.status}). If you believe this is an error, please contact our team with
            order reference {order.number}.
          </span>
        </div>
      )}

      <div className="mt-m" style={{ borderTop: "1px solid var(--sand-12)", paddingTop: 24 }}>
        <span className="label label--dim">ITEMS IN THIS ORDER</span>
        <div style={{ display: "grid", gap: 18, marginTop: 16 }}>
          {order.items.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid var(--sand-12)",
                background: "var(--charcoal)",
                padding: 20,
                display: "grid",
                gap: 12,
              }}
            >
              <div className="flex" style={{ justifyContent: "space-between", alignItems: "baseline", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ fontSize: 22 }}>{item.productName}</h3>
                  <span className="label label--blue">{item.packageName}</span>
                </div>
                <span className="mono">{formatPrice(item.unitPrice * item.quantity, order.currency)}</span>
              </div>

              {isPaid && item.deliveryInstructions && (
                <p className="body-s" style={{ color: "var(--sand-80)", margin: 0 }}>
                  {item.deliveryInstructions}
                </p>
              )}

              {isPaid && item.hasDownload && (
                <div>
                  <a
                    href={`/api/orders/${encodeURIComponent(order.id)}/download/${encodeURIComponent(item.id)}?token=${encodeURIComponent(token)}`}
                    className="btn btn--primary btn--sm"
                  >
                    Download Website Files ↓
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div
        className="flex mt-m"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          paddingTop: 20,
          borderTop: "1px solid var(--sand-12)",
        }}
      >
        <div className="label label--dim">
          TOTAL: <strong style={{ color: "var(--sand)" }}>{formatPrice(order.total, order.currency)}</strong> ·{" "}
          {order.paidAt ? `VERIFIED ${formatDateTime(order.paidAt)}` : `CREATED ${formatDateTime(order.createdAt)}`}
        </div>
        <div className="flex gap-s wrap">
          <Link href="/account" className="btn btn--sm">
            My Account
          </Link>
          <Link href="/websites" className="btn btn--sm">
            Back to Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
