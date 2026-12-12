import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AccountAuthForm } from "@/components/site/AccountAuthForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false },
};

export default async function AccountRegisterPage() {
  const session = await getSession();
  if (session) redirect("/account");

  return (
    <section className="page-hero">
      <div className="container">
        <AccountAuthForm mode="register" />
      </div>
    </section>
  );
}
