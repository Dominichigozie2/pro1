import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";

export const metadata = {
  title: "Messages",
};

type SearchParams = Promise<{ status?: string | string[] }>;

const MESSAGE_STATUSES = ["ALL", "NEW", "READ", "REPLIED", "ARCHIVED"] as const;

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await requireAdmin();

  const sp = await searchParams;
  const statusParam = typeof sp.status === "string" ? sp.status.toUpperCase() : "ALL";
  const statusFilter = (MESSAGE_STATUSES as readonly string[]).includes(statusParam)
    ? statusParam
    : "ALL";

  const [messages, statusCounts] = await Promise.all([
    db.contactMessage.findMany({
      where: statusFilter !== "ALL" ? { status: statusFilter } : undefined,
      orderBy: { createdAt: "desc" },
    }),
    db.contactMessage.groupBy({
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
          <div className="adm-kicker">06 · Inbox</div>
          <h1 className="adm-title">Messages</h1>
          <p className="adm-subtitle">General inquiries submitted via the public contact form.</p>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist" aria-label="Filter messages by status">
          {MESSAGE_STATUSES.map((st) => {
            const count = st === "ALL" ? totalCount : (countMap.get(st) ?? 0);
            return (
              <Link
                key={st}
                href={st === "ALL" ? "/admin/messages" : `/admin/messages?status=${st}`}
                className={`adm-tab ${statusFilter === st ? "is-active" : ""}`}
              >
                <span>{st}</span>
                <span className="adm-tab-count">{count}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <section className="adm-panel">
        {messages.length === 0 ? (
          <div className="adm-empty">No messages in this view.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((msg) => (
                  <tr key={msg.id}>
                    <td>
                      <Link href={`/admin/messages/${msg.id}`} className="adm-link">
                        {msg.name}
                      </Link>
                      <div className="adm-mono adm-dim">{msg.email}</div>
                    </td>
                    <td>
                      <Link href={`/admin/messages/${msg.id}`} className="adm-link">
                        {msg.subject}
                      </Link>
                      <div className="adm-dim" style={{ maxWidth: 460, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {msg.message}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={msg.status} />
                    </td>
                    <td className="adm-mono adm-dim">{formatDateTime(msg.createdAt)}</td>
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
