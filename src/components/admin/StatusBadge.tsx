const TONES: Record<string, string> = {
  // Products
  PUBLISHED: "adm-badge--ok",
  DRAFT: "adm-badge--warn",
  ARCHIVED: "adm-badge--muted",
  // Orders (payment)
  PAID: "adm-badge--ok",
  PENDING: "adm-badge--warn",
  FAILED: "adm-badge--danger",
  EXPIRED: "adm-badge--muted",
  REFUNDED: "adm-badge--danger",
  // Fulfillment
  NEW: "adm-badge--blue",
  IN_PROGRESS: "adm-badge--warn",
  DELIVERED: "adm-badge--ok",
  // Custom Requests
  REVIEWING: "adm-badge--warn",
  QUOTED: "adm-badge--blue",
  WON: "adm-badge--ok",
  CLOSED: "adm-badge--muted",
  // Messages
  READ: "adm-badge--muted",
  REPLIED: "adm-badge--ok",
};

export function StatusBadge({ status }: { status: string }) {
  const tone = TONES[status] ?? "adm-badge--muted";
  return <span className={`adm-badge ${tone}`}>{status.replace(/_/g, " ")}</span>;
}
