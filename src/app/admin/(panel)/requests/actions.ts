"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export type RequestUpdateState = {
  ok?: boolean;
  message?: string;
  error?: string;
};

const requestUpdateSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["NEW", "REVIEWING", "QUOTED", "IN_PROGRESS", "WON", "CLOSED"]),
  adminNotes: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => v || null),
});

export async function updateCustomRequestAction(
  _prev: RequestUpdateState,
  formData: FormData,
): Promise<RequestUpdateState> {
  await requireAdmin();

  const parsed = requestUpdateSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    status: String(formData.get("status") ?? ""),
    adminNotes: String(formData.get("adminNotes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid request update." };
  }

  const existing = await db.customRequest.findUnique({
    where: { id: parsed.data.id },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Custom request not found." };
  }

  await db.customRequest.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      adminNotes: parsed.data.adminNotes,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/requests");
  revalidatePath(`/admin/requests/${parsed.data.id}`);

  return { ok: true, message: "Request status and notes saved." };
}
