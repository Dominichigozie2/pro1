"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type LoginState = {
  error?: string;
};

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

function safeAdminNext(raw: string | undefined): string {
  if (!raw) return "/admin";
  if (!raw.startsWith("/admin")) return "/admin";
  if (raw.startsWith("//") || raw.includes("\\") || raw.startsWith("/admin/login")) return "/admin";
  if (!/^\/admin(\/|\?|$)/.test(raw)) return "/admin";
  return raw;
}

export async function adminLoginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const hdrs = await headers();
  const ip = clientIp(hdrs);
  const rl = rateLimit(`admin-login:${ip}`, 10, 15 * 60_000);
  if (!rl.ok) {
    return { error: "Too many sign-in attempts. Please wait a few minutes and try again." };
  }

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    next: typeof formData.get("next") === "string" ? String(formData.get("next")) : undefined,
  });

  if (!parsed.success) {
    return { error: "Invalid email or password." };
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, email: true, name: true, role: true, passwordHash: true },
  });

  if (!user || user.role !== "ADMIN") {
    return { error: "Invalid email or password." };
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password." };
  }

  await createSession({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  redirect(safeAdminNext(parsed.data.next));
}
