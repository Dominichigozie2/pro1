"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export type OrderUpdateState = {
  ok?: boolean;
  message?: string;
  error?: string;
};

const orderFulfillmentSchema = z.object({
  id: z.string().trim().min(1),
  fulfillment: z.enum(["NEW", "IN_PROGRESS", "DELIVERED"]),
  adminNotes: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => v || null),
});

/**
 * Updates fulfillment status and internal admin notes ONLY.
 * Payment status (`Order.status`) is strictly read-only and controlled exclusively by the Stripe webhook.
 */
export async function updateOrderFulfillmentAction(
  _prev: OrderUpdateState,
  formData: FormData,
): Promise<OrderUpdateState> {
  await requireAdmin();

  const parsed = orderFulfillmentSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    fulfillment: String(formData.get("fulfillment") ?? ""),
    adminNotes: String(formData.get("adminNotes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid fulfillment update." };
  }

  const existing = await db.order.findUnique({
    where: { id: parsed.data.id },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Order not found." };
  }

  await db.order.update({
    where: { id: parsed.data.id },
    data: {
      fulfillment: parsed.data.fulfillment,
      adminNotes: parsed.data.adminNotes,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.id}`);

  return { ok: true, message: "Fulfillment status and notes saved." };
}
