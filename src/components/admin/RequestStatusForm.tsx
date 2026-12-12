"use client";

import { useActionState } from "react";
import {
  updateCustomRequestAction,
  type RequestUpdateState,
} from "@/app/admin/(panel)/requests/actions";

const initialState: RequestUpdateState = {};

export function RequestStatusForm({
  requestId,
  status,
  adminNotes,
}: {
  requestId: string;
  status: string;
  adminNotes: string | null;
}) {
  const [state, action, pending] = useActionState(updateCustomRequestAction, initialState);

  return (
    <form action={action} className="adm-stack" style={{ gap: 14 }}>
      <input type="hidden" name="id" value={requestId} />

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
        <label className="adm-label" htmlFor="req-status">
          Pipeline Status
        </label>
        <select id="req-status" name="status" defaultValue={status} className="adm-select">
          <option value="NEW">NEW — Unreviewed brief</option>
          <option value="REVIEWING">REVIEWING — Evaluating scope</option>
          <option value="QUOTED">QUOTED — Proposal sent</option>
          <option value="IN_PROGRESS">IN PROGRESS — Active build</option>
          <option value="WON">WON — Closed won</option>
          <option value="CLOSED">CLOSED — Archived / declined</option>
        </select>
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="req-notes">
          Internal Admin Notes
        </label>
        <textarea
          id="req-notes"
          name="adminNotes"
          rows={6}
          defaultValue={adminNotes ?? ""}
          placeholder="Call notes, quote breakdown, milestones…"
          className="adm-textarea"
        />
      </div>

      <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
        {pending ? "Saving…" : "Save Status & Notes"}
      </button>
    </form>
  );
}
