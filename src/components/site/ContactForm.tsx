"use client";

import React, { useState } from "react";
import type { FieldErrors } from "@/lib/validation";
import { triggerDitherExplosion } from "./DitherCanvas";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", companyWebsite: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  const setField = (key: keyof typeof form, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setServerError(null);
    setErrors({});

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setServerError(data.error || "Please check your message details.");
        setSubmitting(false);
        return;
      }
      setSentId(data.id || "MSG");
      setForm({ name: "", email: "", subject: "", message: "", companyWebsite: "" });
      triggerDitherExplosion(window.innerWidth / 2, window.innerHeight / 2, "md");
    } catch {
      setServerError("Network error while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sentId) {
    return (
      <div className="notice notice--ok" role="status">
        <div>
          <span className="label label--blue">MESSAGE SENT / REF {sentId.slice(-8).toUpperCase()}</span>
          <h3 className="display-s" style={{ marginTop: 10 }}>
            Thanks for reaching out.
          </h3>
          <p className="lede" style={{ marginTop: 10 }}>
            Your message has been logged with our team and a confirmation has been sent to your email. We respond within
            one business day.
          </p>
          <button type="button" className="btn btn--sm mt-m" onClick={() => setSentId(null)}>
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="hp" aria-hidden="true">
        <label htmlFor="contact-hp">Website</label>
        <input
          id="contact-hp"
          tabIndex={-1}
          autoComplete="off"
          value={form.companyWebsite}
          onChange={(e) => setField("companyWebsite", e.target.value)}
        />
      </div>

      {serverError && (
        <div className="notice notice--err" role="alert" style={{ marginBottom: 20 }}>
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-grid">
        <div className={`field ${errors.name ? "has-error" : ""}`}>
          <label htmlFor="contact-name">Your Name *</label>
          <input
            id="contact-name"
            type="text"
            required
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className={`field ${errors.email ? "has-error" : ""}`}>
          <label htmlFor="contact-email">Email Address *</label>
          <input
            id="contact-email"
            type="email"
            required
            placeholder="you@company.com"
            value={form.email}
            onChange={(e) => setField("email", e.target.value)}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className={`field span-2 ${errors.subject ? "has-error" : ""}`}>
          <label htmlFor="contact-subject">Subject *</label>
          <input
            id="contact-subject"
            type="text"
            required
            placeholder="Licensing question, quotation, or partnership…"
            value={form.subject}
            onChange={(e) => setField("subject", e.target.value)}
          />
          {errors.subject && <span className="field-error">{errors.subject}</span>}
        </div>

        <div className={`field span-2 ${errors.message ? "has-error" : ""}`}>
          <label htmlFor="contact-message">Message *</label>
          <textarea
            id="contact-message"
            required
            placeholder="How can our studio help?"
            value={form.message}
            onChange={(e) => setField("message", e.target.value)}
          />
          {errors.message && <span className="field-error">{errors.message}</span>}
        </div>
      </div>

      <div className="brief-foot">
        <button type="submit" className="btn btn--primary" disabled={submitting} data-dither="md">
          {submitting ? "Sending…" : "Send Message"} <span className="btn-arrow">→</span>
        </button>
        <span className="brief-note">We reply within one business day.</span>
      </div>
    </form>
  );
}
