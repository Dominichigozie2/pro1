import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  const [newRequestsCount, newMessagesCount] = await Promise.all([
    db.customRequest.count({ where: { status: "NEW" } }),
    db.contactMessage.count({ where: { status: "NEW" } }),
  ]);

  return (
    <AdminShell
      userName={session.name}
      userEmail={session.email}
      newRequestsCount={newRequestsCount}
      newMessagesCount={newMessagesCount}
    >
      {children}
    </AdminShell>
  );
}
