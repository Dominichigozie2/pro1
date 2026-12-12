import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";

export type Role = "ADMIN" | "CUSTOMER";
export type Session = { userId: string; email: string; role: Role; name?: string | null };

const COOKIE = "pro1_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set (>= 32 chars)");
    return new TextEncoder().encode("dev-only-insecure-secret-change-me-please-0000");
  }
  return new TextEncoder().encode(s);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(user: { id: string; email: string; role: string; name?: string | null }) {
  const token = await new SignJWT({ email: user.email, role: user.role, name: user.name ?? null })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return {
      userId: payload.sub,
      email: String(payload.email),
      role: payload.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      name: (payload.name as string | null) ?? null,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const session = await verifySessionToken(jar.get(COOKIE)?.value);
  if (!session) return null;
  // Re-check role against DB so revoked admins lose access immediately
  const user = await db.user.findUnique({ where: { id: session.userId }, select: { role: true, email: true, name: true } });
  if (!user) return null;
  return { ...session, role: user.role === "ADMIN" ? "ADMIN" : "CUSTOMER", email: user.email, name: user.name };
}

/** Use at the top of every admin page and admin server action. */
export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/admin/login");
  return session;
}

export async function requireUser(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/account/login");
  return session;
}

export const SESSION_COOKIE = COOKIE;
