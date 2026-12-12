import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readDeliverable } from "@/lib/storage";

export async function GET(req: Request, ctx: { params: Promise<{ id: string; itemId: string }> }) {
  const { id, itemId } = await ctx.params;
  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: {
        where: { id: itemId },
        include: { product: { select: { slug: true, name: true, deliveryFile: true, deliveryInstructions: true } } },
      },
    },
  });

  if (!order || order.items.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  const session = await getSession();
  const authorized =
    (token && token === order.accessToken) ||
    (session && (session.role === "ADMIN" || session.email.toLowerCase() === order.email.toLowerCase()));

  if (!authorized) {
    return new Response("Forbidden", { status: 403 });
  }

  // Strictly enforce verified PAID status before serving any deliverable
  if (order.status !== "PAID") {
    return new Response("Payment has not been verified for this order.", { status: 402 });
  }

  const item = order.items[0];
  const key = item.product?.deliveryFile;
  if (!key) {
    return new Response("No downloadable archive is attached to this product yet. Please check the delivery instructions.", {
      status: 404,
    });
  }

  const buf = await readDeliverable(key);
  if (!buf) {
    return new Response("Deliverable file missing on server. Contact support with your order number.", { status: 404 });
  }

  const ext = key.split(".").pop() || "zip";
  const filename = `${item.product?.slug || "pro1-website"}-${order.number}.${ext}`;

  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
