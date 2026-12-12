"use client";

import { useActionState } from "react";
import {
  updateOrderFulfillmentAction,
  type OrderUpdateState,
} from "@/app/admin/(panel)/orders/actions";

const initialState: OrderUpdateState = {};

export function OrderFulfillmentForm({
  orderId,
  fulfillment,
  adminNotes,
}: {
  orderId: string;
  fulfillment: string;
  adminNotes: string | null;
}) {
  const [state, action, pending] = useActionState(updateOrderFulfillmentAction, initialState);

  return (
    <form action={action} className="adm-stack" style={{ gap: 14 }}>
      <input type="hidden" name="id" value={orderId} />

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
        <label className="adm-label" htmlFor="order-fulfillment">
          Fulfillment Status
        </label>
        <select
          id="order-fulfillment"
          name="fulfillment"
          defaultValue={fulfillment}
          className="adm-select"
        >
          <option value="NEW">NEW — Not started</option>
          <option value="IN_PROGRESS">IN PROGRESS — Setup / customization underway</option>
          <option value="DELIVERED">DELIVERED — Completed &amp; handed off</option>
        </select>
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="order-notes">
          Internal Admin Notes
        </label>
        <textarea
          id="order-notes"
          name="adminNotes"
          rows={5}
          defaultValue={adminNotes ?? ""}
          placeholder="Handoff checklist, domain details, deployment notes…"
          className="adm-textarea"
        />
      </div>

      <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
        {pending ? "Saving…" : "Update Fulfillment"}
      </button>
    </form>
  );
}
