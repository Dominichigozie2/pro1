import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = {
  title: "Custom Requests",
};

type SearchParams = Promise<{ status?: string | string[] }>;

const REQUEST_STATUSES = [
  "ALL",
  "NEW",
  "REVIEWING",
  "QUOTED",
  "IN_PROGRESS",
  "WON",
  "CLOSED",
] as const;

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();

  const sp = await searchParams;
  const statusParam = typeof sp.status === "string" ? sp.status.toUpperCase() : "ALL";
  const statusFilter = (REQUEST_STATUSES as readonly string[]).includes(statusParam)
    ? statusParam
    : "ALL";

  const [requests, statusCounts] = await Promise.all([
    db.customRequest.findMany({
      where: statusFilter !== "ALL" ? { status: statusFilter } : undefined,
      orderBy: { createdAt: "desc" },
    }),
    db.customRequest.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const countMap = new Map(statusCounts.map((s) => [s.status, s._count._all]));
  const totalCount = statusCounts.reduce((sum, s) => sum + s._count._all, 0);

  return (
    <div>
      <div className="adm-head">
        <div>
          <div className="adm-kicker">05 · Studio Pipeline</div>
          <h1 className="adm-title">Custom Requests</h1>
          <p className="adm-subtitle">
            Bespoke website commission inquiries submitted through the studio brief form.
          </p>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter custom requests by status">
          {REQUEST_STATUSES.map((st) => {
            const count = st === "ALL" ? totalCount : (countMap.get(st) ?? 0);
            return (
              <Link
                key={st}
                href={st === "ALL" ? "/admin/requests" : `/admin/requests?status=${st}`}
                className={`adm-tab ${statusFilter === st ? "is-active" : ""}`}
              >
                <span>{st.replace(/_/g, " ")}</span>
                <span className="adm-tab-count">{count}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <section className="adm-panel">
        {requests.length === 0 ? (
          <div className="adm-empty">No custom requests in this view.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Website Type</th>
                  <th>Budget</th>
                  <th>Timeline</th>
                  <th>Status</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <Link href={`/admin/requests/${req.id}`} className="adm-link">
                        {req.fullName}
                      </Link>
                      <div className="adm-mono adm-dim">{req.email}</div>
                    </td>
                    <td>
                      <div>{req.websiteType}</div>
                      {req.businessName ? <div className="adm-dim">{req.businessName}</div> : null}
                    </td>
                    <td className="adm-mono">{req.budget}</td>
                    <td className="adm-dim">{req.timeline}</td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="adm-mono adm-dim">{formatDateTime(req.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
