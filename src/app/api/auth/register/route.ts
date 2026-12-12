import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { fieldErrors, registerSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = rateLimit(`register:${clientIp(req.headers)}`, 6, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many registration attempts. Please wait a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your registration details.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await db.user.create({
    data: { name, email, passwordHash, role: "CUSTOMER" },
  });

  // Link any previous guest orders / customer record with the same email
  await db.customer.upsert({
    where: { email },
    update: { userId: user.id, name },
    create: { email, name, userId: user.id },
  });

  await createSession({ id: user.id, email: user.email, role: user.role, name: user.name });
  return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } }, { status: 201 });
}
