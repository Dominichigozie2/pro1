import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CURRENCY, formatDate, formatPrice } from "@/lib/format";

export const metadata = {
  title: "Customers",
};

type SearchParams = Promise<{ q?: string | string[] }>;

export default async function AdminCustomersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const customers = await db.customer.findMany({
    where: q
      ? {
          OR: [
            { email: { contains: q } },
            { name: { contains: q } },
            { company: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      orders: {
        select: { status: true, total: true },
      },
    },
  });

  return (
    <div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">04 · Directory</div>
          <h1 className="adm-title">Customers</h1>
          <p className="adm-subtitle">
            {customers.length} {customers.length === 1 ? "customer" : "customers"} recorded from marketplace orders &amp; accounts.
          </p>
        </div>

        <form method="GET" action="/admin/customers" className="adm-search-form">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search email, name, company…"
            className="adm-input adm-input--sm"
            style={{ width: 250 }}
          />
          <button type="submit" className="adm-btn adm-btn--sm">
            Search
          </button>
          {q ? (
            <Link href="/admin/customers" className="adm-btn adm-btn--ghost adm-btn--sm">
              Reset
            </Link>
          ) : null}
        </form>
      </div>

      <section className="adm-panel">
        {customers.length === 0 ? (
          <div className="adm-empty">
            {q ? "No customers match your search." : "No customers yet."}
          </div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Company</th>
                  <th className="adm-right">Orders</th>
                  <th className="adm-right">Total Spent (Paid)</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => {
                  const totalSpent = c.orders
                    .filter((o) => o.status === "PAID")
                    .reduce((sum, o) => sum + o.total, 0);

                  return (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/admin/customers/${c.id}`} className="adm-link adm-mono">
                          {c.email}
                        </Link>
                      </td>
                      <td>{c.name || <span className="adm-dim">—</span>}</td>
                      <td>{c.company || <span className="adm-dim">—</span>}</td>
                      <td className="adm-num adm-right">{c.orders.length}</td>
                      <td className="adm-num adm-right">{formatPrice(totalSpent, CURRENCY)}</td>
                      <td className="adm-mono adm-dim">{formatDate(c.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
