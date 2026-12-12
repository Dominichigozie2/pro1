"use client";

import { useActionState } from "react";
import { adminLoginAction, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

export function AdminLoginForm({ nextPath }: { nextPath?: string }) {
  const [state, action, pending] = useActionState(adminLoginAction, initialState);

  return (
    <form action={action} className="adm-stack" style={{ gap: 16 }}>
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

      {state.error ? (
        <div className="adm-alert adm-alert--err" role="alert">
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="adm-field">
        <label className="adm-label" htmlFor="admin-email">
          Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@pro1.studio"
          className="adm-input"
        />
      </div>

      <div className="adm-field">
        <label className="adm-label" htmlFor="admin-password">
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••••••"
          className="adm-input"
        />
      </div>

      <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
        {pending ? "Signing in…" : "Sign in to Studio Back-Office"}
      </button>
    </form>
  );
}
