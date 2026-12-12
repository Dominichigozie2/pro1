import Link from "next/link";

interface DemoBarProps {
  name: string;
  slug: string;
}

export function DemoBar({ name, slug }: DemoBarProps) {
  return (
    <aside className="demo-bar" aria-label="PRO1 live demo controls">
      <div className="demo-bar__inner">
        <div className="demo-bar__left">
          <Link href="/" className="demo-bar__brand" aria-label="PRO1. Home">
            PRO1<span className="demo-bar__dot">.</span>
          </Link>
          <span className="demo-bar__sep" aria-hidden="true">
            /
          </span>
          <span className="demo-bar__badge">
            <span className="demo-bar__pulse" aria-hidden="true" />
            PRO1. LIVE DEMO — {name}
          </span>
        </div>

        <div className="demo-bar__actions">
          <Link href={`/websites/${slug}`} className="demo-bar__back">
            <span aria-hidden="true">←</span> Back to product
          </Link>
          <Link href={`/websites/${slug}#packages`} className="demo-bar__cta">
            Buy this website
          </Link>
        </div>
      </div>
    </aside>
  );
}
