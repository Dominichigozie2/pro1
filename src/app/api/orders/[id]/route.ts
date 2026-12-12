import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            select: { slug: true, deliveryFile: true, deliveryInstructions: true },
          },
        },
      },
    },
  });

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const session = await getSession();
  const authorized =
    (token && token === order.accessToken) ||
    (session && (session.role === "ADMIN" || session.email.toLowerCase() === order.email.toLowerCase()));

  if (!authorized) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const isPaid = order.status === "PAID";

  return NextResponse.json({
    id: order.id,
    number: order.number,
    status: order.status,
    fulfillment: order.fulfillment,
    currency: order.currency,
    total: order.total,
    paidAt: order.paidAt,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      packageName: item.packageName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      slug: item.product?.slug ?? null,
      hasDownload: isPaid && Boolean(item.product?.deliveryFile),
      deliveryInstructions: isPaid ? item.product?.deliveryInstructions ?? null : null,
    })),
  });
}
