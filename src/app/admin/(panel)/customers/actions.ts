"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export type CustomerUpdateState = {
  ok?: boolean;
  message?: string;
  error?: string;
};

const customerSchema = z.object({
  id: z.string().trim().min(1),
  name: z
    .string()
    .trim()
    .max(120, "Name must be at most 120 characters")
    .optional()
    .transform((v) => v || null),
  phone: z
    .string()
    .trim()
    .max(60, "Phone must be at most 60 characters")
    .optional()
    .transform((v) => v || null),
  company: z
    .string()
    .trim()
    .max(160, "Company must be at most 160 characters")
    .optional()
    .transform((v) => v || null),
  notes: z
    .string()
    .trim()
    .max(5000, "Notes must be at most 5000 characters")
    .optional()
    .transform((v) => v || null),
});

export async function updateCustomerAction(
  _prev: CustomerUpdateState,
  formData: FormData,
): Promise<CustomerUpdateState> {
  await requireAdmin();

  const parsed = customerSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    company: String(formData.get("company") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid customer data." };
  }

  const existing = await db.customer.findUnique({
    where: { id: parsed.data.id },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Customer not found." };
  }

  await db.customer.update({
    where: { id: parsed.data.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      company: parsed.data.company,
      notes: parsed.data.notes,
    },
  });

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${parsed.data.id}`);

  return { ok: true, message: "Customer profile updated." };
}
