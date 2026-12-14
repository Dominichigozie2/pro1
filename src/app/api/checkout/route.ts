import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { CURRENCY, SITE_URL } from "@/lib/format";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = rateLimit(`checkout:${clientIp(req.headers)}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many checkout attempts. Please wait a moment and try again." }, { status: 429 });
  }

  if (!stripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "Online payments are not yet connected on this server. Configure STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in the environment to enable live checkout, or contact our team to request an invoice.",
        code: "STRIPE_UNCONFIGURED",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your checkout details.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }

  const { email, name, items } = parsed.data;
  const sessionUser = await getSession();

  // Deduplicate by packageId while preserving quantities
  const counts = new Map<string, { productId: string; packageId: string; quantity: number }>();
  for (const item of items) {
    const key = `${item.productId}:${item.packageId}`;
    const existing = counts.get(key);
    if (existing) existing.quantity += 1;
    else counts.set(key, { productId: item.productId, packageId: item.packageId, quantity: 1 });
  }

  // Authoritative lookup from DB (never trust client-supplied prices)
  const resolved: Array<{
    productId: string;
    packageId: string;
    productName: string;
    packageName: string;
    unitPrice: number;
    quantity: number;
    tagline: string;
  }> = [];

  for (const entry of counts.values()) {
    const pkg = await db.package.findFirst({
      where: {
        id: entry.packageId,
        productId: entry.productId,
        active: true,
        product: { status: "PUBLISHED" },
      },
      include: { product: { select: { name: true, tagline: true } } },
    });
    if (!pkg || pkg.price <= 0) {
      return NextResponse.json(
        { error: "One or more selected website packages are no longer available. Please refresh your cart." },
        { status: 400 },
      );
    }
    resolved.push({
      productId: pkg.productId,
      packageId: pkg.id,
      productName: pkg.product.name,
      packageName: pkg.name,
      unitPrice: pkg.price,
      quantity: entry.quantity,
      tagline: pkg.product.tagline,
    });
  }

  const total = resolved.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  // Upsert customer record and link if logged in with matching email
  const customer = await db.customer.upsert({
    where: { email },
    update: {
      ...(name ? { name } : {}),
      ...(sessionUser && sessionUser.email.toLowerCase() === email ? { userId: sessionUser.userId } : {}),
    },
    create: {
      email,
      name: name || sessionUser?.name || null,
      userId: sessionUser && sessionUser.email.toLowerCase() === email ? sessionUser.userId : null,
    },
  });

  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const orderNumber = `PRO1-${year}-${rand}`;
  const accessToken = crypto.randomBytes(24).toString("hex");

  const order = await db.order.create({
    data: {
      number: orderNumber,
      email,
      name: name || customer.name,
      customerId: customer.id,
      status: "PENDING",
      fulfillment: "NEW",
      currency: CURRENCY,
      total,
      accessToken,
      items: {
        create: resolved.map((i) => ({
          productId: i.productId,
          packageId: i.packageId,
          productName: i.productName,
          packageName: i.packageName,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
        })),
      },
    },
  });

  try {
    const stripe = getStripe();
    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      client_reference_id: order.id,
      metadata: {
        orderId: order.id,
        orderNumber: order.number,
      },
      line_items: resolved.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: CURRENCY,
          unit_amount: item.unitPrice,
          product_data: {
            name: `${item.productName} — ${item.packageName}`,
            description: item.tagline,
          },
        },
      })),
      success_url: `${SITE_URL}/checkout/success?order=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.accessToken)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/checkout/cancel?order=${encodeURIComponent(order.id)}`,
    });

    await db.order.update({
      where: { id: order.id },
      data: { stripeSessionId: stripeSession.id },
    });

    if (!stripeSession.url) {
      return NextResponse.json({ error: "Payment provider did not return a checkout URL." }, { status: 502 });
    }

    return NextResponse.json({ url: stripeSession.url, orderId: order.id, orderNumber: order.number });
  } catch (err) {
    console.error("[checkout] Stripe session error:", err);
    await db.order.update({ where: { id: order.id }, data: { status: "FAILED" } }).catch(() => {});
    return NextResponse.json(
      { error: "Could not initialize Stripe checkout. Please verify your payment provider configuration or try again." },
      { status: 502 },
    );
  }
}
