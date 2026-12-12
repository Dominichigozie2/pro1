import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { MessageStatusForm } from "@/components/admin/MessageStatusForm";

export const metadata = {
  title: "Message Detail",
};

type Params = Promise<{ id: string }>;

export default async function AdminMessageDetailPage({ params }: { params: Params }) {
  await requireAdmin();

  const { id } = await params;
  let msg = await db.contactMessage.findUnique({ where: { id } });
  if (!msg) notFound();

  // Auto-mark NEW -> READ when opened
  if (msg.status === "NEW") {
    msg = await db.contactMessage.update({
      where: { id: msg.id },
      data: { status: "READ" },
    });
  }

  const mailtoHref = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(
    `Re: ${msg.subject}`,
  )}`;

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/messages">Messages</Link>
        <span>/</span>
        <span>{msg.subject}</span>
      </div>

      <div className="adm-head">
        <div>
          <div className="adm-kicker">06 · Contact Message</div>
          <h1 className="adm-title">{msg.subject}</h1>
          <p className="adm-subtitle">
            From {msg.name} ({msg.email}) · Received {formatDateTime(msg.createdAt)}
          </p>
        </div>
        <div className="adm-actions">
          <StatusBadge status={msg.status} />
          <a href={mailtoHref} className="adm-btn adm-btn--primary adm-btn--sm">
            Reply via Email ↗
          </a>
        </div>
      </div>

      <div className="adm-grid-aside">
        <div className="adm-stack">
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Sender</h2>
              <span className="adm-panel-meta">ID: {msg.id}</span>
            </div>
            <div className="adm-panel-body">
              <dl className="adm-dl">
                <div>
                  <dt>Name</dt>
                  <dd>{msg.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd className="adm-mono">
                    <a href={mailtoHref} className="adm-link">
                      {msg.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Received</dt>
                  <dd className="adm-mono">{formatDateTime(msg.createdAt)}</dd>
                </div>
                <div>
                  <dt>Last Updated</dt>
                  <dd className="adm-mono">{formatDateTime(msg.updatedAt)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Message</h2>
            </div>
            <div className="adm-panel-body">
              <div className="adm-prose">{msg.message}</div>
            </div>
          </section>
        </div>

        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Status &amp; Notes</h2>
          </div>
          <div className="adm-panel-body">
            <MessageStatusForm
              messageId={msg.id}
              status={msg.status}
              adminNotes={msg.adminNotes}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
