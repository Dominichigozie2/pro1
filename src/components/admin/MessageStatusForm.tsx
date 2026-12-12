"use client";

import { useActionState } from "react";
import {
  deleteMessageAction,
  updateMessageAction,
  type MessageUpdateState,
} from "@/app/admin/(panel)/messages/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

const initialState: MessageUpdateState = {};

export function MessageStatusForm({
  messageId,
  status,
  adminNotes,
}: {
  messageId: string;
  status: string;
  adminNotes: string | null;
}) {
  const [state, action, pending] = useActionState(updateMessageAction, initialState);

  return (
    <div className="adm-stack" style={{ gap: 18 }}>
      <form action={action} className="adm-stack" style={{ gap: 14 }}>
        <input type="hidden" name="id" value={messageId} />

        {state.error ? (
          <div className="adm-alert adm-alert--err" role="alert">
            <span>{state.error}</span>
          </div>
        ) : null}
        {state.ok && state.message ? (
          <div className="adm-alert adm-alert--ok" role="status">
            <span>{state.message}</span>
          </div>
        ) : null}

        <div className="adm-field">
          <label className="adm-label" htmlFor="msg-status">
            Status
          </label>
          <select id="msg-status" name="status" defaultValue={status} className="adm-select">
            <option value="NEW">NEW — Unread</option>
            <option value="READ">READ — Reviewed</option>
            <option value="REPLIED">REPLIED — Responded</option>
            <option value="ARCHIVED">ARCHIVED — Closed</option>
          </select>
        </div>

        <div className="adm-field">
          <label className="adm-label" htmlFor="msg-notes">
            Internal Admin Notes
          </label>
          <textarea
            id="msg-notes"
            name="adminNotes"
            rows={5}
            defaultValue={adminNotes ?? ""}
            placeholder="Follow-up notes or context…"
            className="adm-textarea"
          />
        </div>

        <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
          {pending ? "Saving…" : "Save Status & Notes"}
        </button>
      </form>

      <div style={{ paddingTop: 14, borderTop: "1px solid var(--adm-border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span className="adm-dim">Permanently remove this message</span>
        <form action={deleteMessageAction}>
          <input type="hidden" name="id" value={messageId} />
          <ConfirmButton
            label="Delete Message"
            confirmLabel="Yes, Delete"
            prompt="Delete?"
          />
        </form>
      </div>
    </div>
  );
}
