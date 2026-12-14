import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { OrderStatusClient } from "@/components/site/OrderStatusClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Status",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage(props: {
  searchParams: Promise<{ order?: string; token?: string }>;
}) {
  const { order: orderId, token } = await props.searchParams;

  if (!orderId) {
    return (
      <section className="page-hero">
        <div className="container">
          <span className="label label--blue">ORDER VERIFICATION</span>
          <h1 className="display-l">Missing order reference.</h1>
          <p className="lede">Check your email confirmation link or sign in to view your purchases.</p>
          <div className="flex gap-s mt-m">
            <Link href="/account" className="btn btn--primary">
              Go to Account
            </Link>
            <Link href="/websites" className="btn">
              Explore Websites
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: { select: { slug: true, deliveryFile: true, deliveryInstructions: true } },
        },
      },
    },
  });

  const session = await getSession();
  const authorized =
    order &&
    ((token && token === order.accessToken) ||
      (session && (session.role === "ADMIN" || session.email.toLowerCase() === order.email.toLowerCase())));

  if (!order || !authorized) {
    return (
      <section className="page-hero">
        <div className="container">
          <span className="label label--blue">ACCESS REQUIRED</span>
          <h1 className="display-l">Order not accessible.</h1>
          <p className="lede">
            Please use the private access link from your checkout confirmation email or sign in with the email used at
            checkout.
          </p>
          <div className="flex gap-s mt-m">
            <Link href="/account/login" className="btn btn--primary">
              Sign In
            </Link>
            <Link href="/contact" className="btn">
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isPaid = order.status === "PAID";

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="label label--blue">ORDER VERIFICATION / {order.number}</span>
          <h1 className="display-l">
            {isPaid ? "Thank You." : "Verifying Payment."}
          </h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <OrderStatusClient
            token={token || order.accessToken}
            initialOrder={{
              id: order.id,
              number: order.number,
              status: order.status,
              fulfillment: order.fulfillment,
              currency: order.currency,
              total: order.total,
              paidAt: order.paidAt?.toISOString() ?? null,
              createdAt: order.createdAt.toISOString(),
              items: order.items.map((i) => ({
                id: i.id,
                productName: i.productName,
                packageName: i.packageName,
                unitPrice: i.unitPrice,
                quantity: i.quantity,
                slug: i.product?.slug ?? null,
                hasDownload: isPaid && Boolean(i.product?.deliveryFile),
                deliveryInstructions: isPaid ? i.product?.deliveryInstructions ?? null : null,
              })),
            }}
          />
        </div>
      </section>
    </>
  );
}
