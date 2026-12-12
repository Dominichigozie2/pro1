"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminLogoutAction } from "@/app/admin/(panel)/actions";

type Props = {
  userName?: string | null;
  userEmail: string;
  newRequestsCount: number;
  newMessagesCount: number;
  children: React.ReactNode;
};

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", code: "00", exact: true, group: "Overview" },
  { href: "/admin/products", label: "Products", code: "01", exact: false, group: "Catalog" },
  { href: "/admin/categories", label: "Categories", code: "02", exact: false, group: "Catalog" },
  { href: "/admin/orders", label: "Orders", code: "03", exact: false, group: "Commerce" },
  { href: "/admin/customers", label: "Customers", code: "04", exact: false, group: "Commerce" },
  { href: "/admin/requests", label: "Custom Requests", code: "05", exact: false, group: "Inbox", badgeKey: "requests" as const },
  { href: "/admin/messages", label: "Messages", code: "06", exact: false, group: "Inbox", badgeKey: "messages" as const },
];

export function AdminShell({
  userName,
  userEmail,
  newRequestsCount,
  newMessagesCount,
  children,
}: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const badgeCount = (key?: "requests" | "messages") => {
    if (key === "requests") return newRequestsCount;
    if (key === "messages") return newMessagesCount;
    return 0;
  };

  let lastGroup = "";

  return (
    <div className="adm-shell">
      {/* Mobile top bar */}
      <header className="adm-mobile-bar">
        <Link href="/admin" className="adm-wordmark" onClick={() => setOpen(false)}>
          PRO1<span>.</span>
        </Link>
        <div className="adm-actions">
          {newRequestsCount + newMessagesCount > 0 ? (
            <span className="adm-nav-badge" title="New inbox items">
              {newRequestsCount + newMessagesCount}
            </span>
          ) : null}
          <button
            type="button"
            className="adm-btn adm-btn--sm"
            aria-expanded={open}
            aria-controls="adm-sidebar-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      {/* Backdrop for mobile drawer */}
      <div
        className={`adm-drawer-backdrop ${open ? "is-open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside id="adm-sidebar-nav" className={`adm-sidebar ${open ? "is-open" : ""}`}>
        <div>
          <div className="adm-brand">
            <Link href="/admin" className="adm-brand-link" onClick={() => setOpen(false)}>
              <span className="adm-wordmark">
                PRO1<span>.</span>
              </span>
              <span className="adm-brand-sub">Studio Back-Office</span>
            </Link>
          </div>

          <nav className="adm-nav" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => {
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              const count = badgeCount(item.badgeKey);

              return (
                <div key={item.href}>
                  {showGroup ? <div className="adm-nav-group">{item.group}</div> : null}
                  <Link
                    href={item.href}
                    className={`adm-nav-link ${active ? "is-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className="adm-nav-link-left">
                      <span className="adm-nav-code">{item.code}</span>
                      <span>{item.label}</span>
                    </span>
                    {count > 0 ? <span className="adm-nav-badge">{count}</span> : null}
                  </Link>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="adm-sidebar-foot">
          <div className="adm-user-meta">
            <div className="adm-user-name">{userName || "Administrator"}</div>
            <div className="adm-user-email">{userEmail}</div>
          </div>

          <div className="adm-foot-actions">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn adm-btn--ghost adm-btn--sm"
            >
              View site ↗
            </Link>
            <form action={adminLogoutAction}>
              <button type="submit" className="adm-btn adm-btn--sm adm-btn--block">
                Logout
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="adm-main">{children}</main>
    </div>
  );
}
