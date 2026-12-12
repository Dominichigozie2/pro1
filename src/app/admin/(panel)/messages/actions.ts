"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export type MessageUpdateState = {
  ok?: boolean;
  message?: string;
  error?: string;
};

const updateMessageSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["NEW", "READ", "REPLIED", "ARCHIVED"]),
  adminNotes: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .transform((v) => v || null),
});

export async function updateMessageAction(
  _prev: MessageUpdateState,
  formData: FormData,
): Promise<MessageUpdateState> {
  await requireAdmin();

  const parsed = updateMessageSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    status: String(formData.get("status") ?? ""),
    adminNotes: String(formData.get("adminNotes") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid message update." };
  }

  const existing = await db.contactMessage.findUnique({
    where: { id: parsed.data.id },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Message not found." };
  }

  await db.contactMessage.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      adminNotes: parsed.data.adminNotes,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${parsed.data.id}`);

  return { ok: true, message: "Message status and notes saved." };
}

const deleteMessageSchema = z.object({
  id: z.string().trim().min(1),
});

export async function deleteMessageAction(formData: FormData) {
  await requireAdmin();

  const parsed = deleteMessageSchema.safeParse({
    id: String(formData.get("id") ?? ""),
  });
  if (!parsed.success) return;

  await db.contactMessage.delete({ where: { id: parsed.data.id } }).catch(() => {});

  revalidatePath("/admin");
  revalidatePath("/admin/messages");
  redirect("/admin/messages");
}
