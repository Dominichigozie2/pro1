import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Optimistic gate for /admin and /account. The authoritative role check
 * happens server-side in every admin page/action via requireAdmin().
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdmin = pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");
  const isAccount = pathname === "/account" || pathname.startsWith("/account/orders");
  if (!isAdmin && !isAccount) return NextResponse.next();

  const token = request.cookies.get("pro1_session")?.value;
  let role: string | null = null;
  if (token) {
    try {
      const secret = process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32 ? process.env.AUTH_SECRET : "dev-only-insecure-secret-change-me-please-0000";
      const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
      role = String(payload.role ?? "");
    } catch {
      role = null;
    }
  }

  if (isAdmin && role !== "ADMIN") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  if (isAccount && !role) {
    const url = request.nextUrl.clone();
    url.pathname = "/account/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account", "/account/orders/:path*"],
};
