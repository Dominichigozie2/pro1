import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { RequestStatusForm } from "@/components/admin/RequestStatusForm";

export const metadata = {
  title: "Custom Request Detail",
};

type Params = Promise<{ id: string }>;

function safeExternalUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol === "http:" || u.protocol === "https:") return u.toString();
    return null;
  } catch {
    return null;
  }
}

export default async function AdminRequestDetailPage({ params }: { params: Params }) {
  await requireAdmin();

  const { id } = await params;
  const req = await db.customRequest.findUnique({ where: { id } });
  if (!req) notFound();

  const refUrl = safeExternalUrl(req.referenceUrl);
  const mailtoHref = `mailto:${encodeURIComponent(req.email)}?subject=${encodeURIComponent(
    `Re: PRO1. Custom Website Request — ${req.websiteType}`,
  )}`;

  return (
    <div>
      <div className="adm-breadcrumb">
        <Link href="/admin/requests">Custom Requests</Link>
        <span>/</span>
        <span>{req.fullName}</span>
      </div>

      <div className="adm-head">
        <div>
          <div className="adm-kicker">05 · Commission Brief</div>
          <h1 className="adm-title">{req.fullName}</h1>
          <p className="adm-subtitle">
            {req.websiteType}
            {req.businessName ? ` · ${req.businessName}` : ""} · Submitted {formatDateTime(req.createdAt)}
          </p>
        </div>
        <div className="adm-actions">
          <StatusBadge status={req.status} />
          <a href={mailtoHref} className="adm-btn adm-btn--primary adm-btn--sm">
            Reply via Email ↗
          </a>
        </div>
      </div>

      <div className="adm-grid-aside">
        <div className="adm-stack">
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Submitted Details</h2>
              <span className="adm-panel-meta">ID: {req.id}</span>
            </div>
            <div className="adm-panel-body">
              <dl className="adm-dl">
                <div>
                  <dt>Full Name</dt>
                  <dd>{req.fullName}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd className="adm-mono">
                    <a href={mailtoHref} className="adm-link">
                      {req.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Business / Brand</dt>
                  <dd>{req.businessName || "—"}</dd>
                </div>
                <div>
                  <dt>Website Type</dt>
                  <dd>{req.websiteType}</dd>
                </div>
                <div>
                  <dt>Budget Range</dt>
                  <dd className="adm-mono">{req.budget}</dd>
                </div>
                <div>
                  <dt>Target Timeline</dt>
                  <dd>{req.timeline}</dd>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <dt>Reference URL</dt>
                  <dd className="adm-mono">
                    {refUrl ? (
                      <a
                        href={refUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="adm-link"
                      >
                        {refUrl} ↗
                      </a>
                    ) : (
                      req.referenceUrl || "—"
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2 className="adm-panel-title">Project Description</h2>
              <span className="adm-panel-meta">Updated {formatDateTime(req.updatedAt)}</span>
            </div>
            <div className="adm-panel-body">
              <div className="adm-prose">{req.description}</div>
            </div>
          </section>
        </div>

        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Triage &amp; Notes</h2>
          </div>
          <div className="adm-panel-body">
            <RequestStatusForm
              requestId={req.id}
              status={req.status}
              adminNotes={req.adminNotes}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
