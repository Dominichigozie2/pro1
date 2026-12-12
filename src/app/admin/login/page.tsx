import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata = {
  title: "Sign In",
};

type SearchParams = Promise<{ next?: string | string[] }>;

export default async function AdminLoginPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const rawNext = typeof sp.next === "string" ? sp.next : undefined;
  const safeNext =
    rawNext && rawNext.startsWith("/admin") && !rawNext.startsWith("//") && !rawNext.startsWith("/admin/login") && /^\/admin(\/|\?|$)/.test(rawNext)
      ? rawNext
      : "/admin";

  const session = await getSession();
  if (session?.role === "ADMIN") {
    redirect(safeNext);
  }

  return (
    <main className="adm-login-page">
      <div className="adm-login-card">
        <div className="adm-login-head">
          <div className="adm-wordmark">
            PRO1<span>.</span>
          </div>
          <div className="adm-brand-sub" style={{ marginTop: 6 }}>
            Admin Authentication · Restricted
          </div>
        </div>

        <AdminLoginForm nextPath={safeNext} />

        <div style={{ marginTop: 22, paddingTop: 14, borderTop: "1px solid var(--adm-border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="adm-mono adm-dim">Authorized personnel only</span>
          <Link href="/" className="adm-mono adm-link">
            Return to site ↗
          </Link>
        </div>
      </div>
    </main>
  );
}
