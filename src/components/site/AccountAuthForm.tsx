"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function AccountAuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="panel-box" style={{ maxWidth: 520 }}>
      <span className="label label--blue">
        {mode === "login" ? "CUSTOMER SIGN IN" : "CREATE CUSTOMER ACCOUNT"}
      </span>
      <h2 className="display-s" style={{ marginTop: 10 }}>
        {mode === "login" ? "Access your purchases & downloads." : "Manage orders & website files in one place."}
      </h2>

      {error && (
        <div className="notice notice--err mt-m" role="alert">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-m">
        {mode === "register" && (
          <div className="field">
            <label htmlFor="auth-name">
              <span>Full Name *</span>
              <span>01</span>
            </label>
            <input
              id="auth-name"
              type="text"
              required
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="auth-email">
            <span>Email Address *</span>
            <span>{mode === "register" ? "02" : "01"}</span>
          </label>
          <input
            id="auth-email"
            type="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="auth-password">
            <span>Password *</span>
            <span>{mode === "register" ? "03" : "02"}</span>
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={8}
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn--primary btn--block mt-m" disabled={loading}>
          {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
        </button>
      </form>

      <div className="mt-m" style={{ paddingTop: 18, borderTop: "1px solid var(--sand-12)" }}>
        {mode === "login" ? (
          <p className="body-s">
            New to PRO1.?{" "}
            <Link href="/account/register" className="link-u" style={{ color: "var(--sand)" }}>
              Create an account
            </Link>{" "}
            (or check out as a guest anytime).
          </p>
        ) : (
          <p className="body-s">
            Already have an account?{" "}
            <Link href="/account/login" className="link-u" style={{ color: "var(--sand)" }}>
              Sign in here
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
