import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { notifyAdmin, sendMail } from "@/lib/email";
import { formatPrice, SITE_URL } from "@/lib/format";

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("[webhook:stripe] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  // Idempotency guard
  const alreadyProcessed = await db.webhookEvent.findUnique({ where: { id: event.id } });
  if (alreadyProcessed) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status === "paid") {
          await markOrderPaid(session);
        }
        break;
      }
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        await markOrderPaid(session);
        break;
      }
      case "checkout.session.async_payment_failed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId || session.client_reference_id;
        if (orderId) {
          await db.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "FAILED" } });
        }
        break;
      }
      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId || session.client_reference_id;
        if (orderId) {
          await db.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "EXPIRED" } });
        }
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        if (pi) {
          await db.order.updateMany({ where: { stripePaymentIntentId: pi }, data: { status: "REFUNDED" } });
        }
        break;
      }
      default:
        break;
    }

    await db.webhookEvent.create({ data: { id: event.id, type: event.type } });
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[webhook:stripe] processing error:", err);
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }
}

async function markOrderPaid(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId || session.client_reference_id;
  const order = orderId
    ? await db.order.findUnique({ where: { id: orderId }, include: { items: true } })
    : await db.order.findUnique({ where: { stripeSessionId: session.id }, include: { items: true } });

  if (!order || order.status === "PAID") return;

  const paymentIntentId =
    typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;

  await db.order.update({
    where: { id: order.id },
    data: {
      status: "PAID",
      paidAt: new Date(),
      stripeSessionId: session.id,
      stripePaymentIntentId: paymentIntentId,
    },
  });

  const accessUrl = `${SITE_URL}/checkout/success?order=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.accessToken)}`;
  const summaryLines = order.items.map((i) => `- ${i.productName} (${i.packageName}) × ${i.quantity} — ${formatPrice(i.unitPrice * i.quantity, order.currency)}`).join("\n");

  await sendMail({
    to: order.email,
    subject: `Order Confirmed — ${order.number}`,
    text: `Thank you for your purchase with PRO1.\n\nOrder: ${order.number}\nTotal: ${formatPrice(order.total, order.currency)}\n\nItems:\n${summaryLines}\n\nAccess your downloads and delivery instructions:\n${accessUrl}\n\nQuestions? Reply to this email and our studio team will help.`,
  });

  await notifyAdmin(
    `New paid order ${order.number}`,
    `Customer: ${order.name || "—"} <${order.email}>\nOrder: ${order.number}\nTotal: ${formatPrice(order.total, order.currency)}\n\nItems:\n${summaryLines}\n\nView in admin: ${SITE_URL}/admin/orders/${order.id}`,
    order.email,
  );
}
