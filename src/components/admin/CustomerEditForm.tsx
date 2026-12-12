"use client";

import { useActionState } from "react";
import {
  updateCustomerAction,
  type CustomerUpdateState,
} from "@/app/admin/(panel)/customers/actions";

const initialState: CustomerUpdateState = {};

export function CustomerEditForm({
  customer,
}: {
  customer: {
    id: string;
    email: string;
    name: string | null;
    phone: string | null;
    company: string | null;
    notes: string | null;
  };
}) {
  const [state, action, pending] = useActionState(updateCustomerAction, initialState);

  return (
    <form action={action} className="adm-stack" style={{ gap: 14 }}>
      <input type="hidden" name="id" value={customer.id} />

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
        <label className="adm-label">Email (Read-Only)</label>
        <input type="email" value={customer.email} readOnly disabled className="adm-input adm-input--mono" />
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="cust-name">
          Full Name
        </label>
        <input
          id="cust-name"
          name="name"
          type="text"
          defaultValue={customer.name ?? ""}
          placeholder="Client name"
          className="adm-input"
        />
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="cust-phone">
          Phone
        </label>
        <input
          id="cust-phone"
          name="phone"
          type="text"
          defaultValue={customer.phone ?? ""}
          placeholder="+31 20 000 0000"
          className="adm-input adm-input--mono"
        />
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="cust-company">
          Company
        </label>
        <input
          id="cust-company"
          name="company"
          type="text"
          defaultValue={customer.company ?? ""}
          placeholder="Studio / Company name"
          className="adm-input"
        />
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="cust-notes">
          Notes
        </label>
        <textarea
          id="cust-notes"
          name="notes"
          rows={5}
          defaultValue={customer.notes ?? ""}
          placeholder="Account notes, billing preferences, project context…"
          className="adm-textarea"
        />
      </div>

      <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
        {pending ? "Saving…" : "Save Customer"}
      </button>
    </form>
  );
}
