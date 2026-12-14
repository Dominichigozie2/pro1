import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Checkout Cancelled",
  robots: { index: false, follow: false },
};

export default function CheckoutCancelPage() {
  return (
    <section className="page-hero">
      <div className="container">
        <span className="label label--blue">CHECKOUT CANCELLED</span>
        <h1 className="display-l">No charge was made.</h1>
        <p className="lede">
          Your selected websites are still saved in your bag whenever you&apos;re ready to continue — or reach out if
          you have questions before buying.
        </p>
        <div className="flex gap-s wrap mt-m">
          <Link href="/checkout" className="btn btn--primary">
            Return to Checkout <span className="btn-arrow">→</span>
          </Link>
          <Link href="/websites" className="btn">
            Explore Websites
          </Link>
          <Link href="/contact" className="btn">
            Ask a Question
          </Link>
        </div>
      </div>
    </section>
  );
}
