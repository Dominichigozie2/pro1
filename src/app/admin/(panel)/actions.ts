"use server";

import { redirect } from "next/navigation";
import { destroySession, requireAdmin } from "@/lib/auth";

export async function adminLogoutAction() {
  await requireAdmin();
  await destroySession();
  redirect("/admin/login");
}
