import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-hero">
      <div className="container">
        <span className="label label--blue">ERROR 404 / NOT FOUND</span>
        <h1 className="display-xl">
          Page Not Found<span className="blue">.</span>
        </h1>
        <p className="lede">The page or website you were looking for could not be found.</p>
        <div className="flex gap-s wrap mt-m">
          <Link href="/" className="btn btn--primary">
            Return Home <span className="btn-arrow">→</span>
          </Link>
          <Link href="/websites" className="btn">
            Explore Websites
          </Link>
        </div>
      </div>
    </section>
  );
}
