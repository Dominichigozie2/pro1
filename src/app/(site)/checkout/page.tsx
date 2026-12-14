import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { stripeConfigured } from "@/lib/stripe";
import { CheckoutClient } from "@/components/site/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const session = await getSession();
  const stripeReady = stripeConfigured();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="label label--blue">SECURE CHECKOUT / STRIPE</span>
          <h1 className="display-l">
            Complete Your Order<span className="blue">.</span>
          </h1>
          <p className="lede">
            Review your selected websites and complete payment securely through Stripe. Guest checkout works out of the
            box.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CheckoutClient
            stripeReady={stripeReady}
            initialEmail={session?.email ?? ""}
            initialName={session?.name ?? ""}
          />
        </div>
      </section>
    </>
  );
}
