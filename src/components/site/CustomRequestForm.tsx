"use client";

import React, { useState } from "react";
import { BUDGETS, TIMELINES, WEBSITE_TYPES, type FieldErrors } from "@/lib/validation";
import { triggerDitherExplosion } from "./DitherCanvas";

type FormState = {
  fullName: string;
  email: string;
  businessName: string;
  websiteType: string;
  description: string;
  budget: string;
  timeline: string;
  referenceUrl: string;
  companyWebsite: string;
};

const INITIAL: FormState = {
  fullName: "",
  email: "",
  businessName: "",
  websiteType: "",
  description: "",
  budget: "",
  timeline: "",
  referenceUrl: "",
  companyWebsite: "",
};

export function CustomRequestForm({
  idPrefix = "custom",
  tone = "dark",
}: {
  idPrefix?: string;
  tone?: "dark" | "sand";
}) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setServerError(null);
    setErrors({});

    try {
      const res = await fetch("/api/custom-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setServerError(data.error || "Please review the highlighted fields and try again.");
        setSubmitting(false);
        return;
      }

      setSubmittedId(data.id || "RECEIVED");
      setForm(INITIAL);
      triggerDitherExplosion(window.innerWidth / 2, window.innerHeight / 2, "lg");
    } catch {
      setServerError("Network error while sending your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className={`brief-confirm ${tone === "sand" ? "brief-confirm--sand" : ""}`} role="status" aria-live="polite">
        <span className="label label--blue">Brief received · Ref {submittedId.slice(-6).toUpperCase()}</span>
        <h3 className="display-s" style={{ marginTop: 12 }}>
          Thank you — your project is with our studio team.
        </h3>
        <p style={{ marginTop: 12, maxWidth: "46ch", opacity: 0.82 }}>
          We review every custom brief personally and will reply within one business day with initial thoughts, timeline
          and an estimate.
        </p>
        <button
          type="button"
          className={`btn btn--sm mt-m ${tone === "sand" ? "btn--dark" : ""}`}
          onClick={() => setSubmittedId(null)}
        >
          Send another brief
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`brief-form ${tone === "sand" ? "brief-form--sand" : ""}`}>
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${idPrefix}-hp`}>Company Website</label>
        <input
          id={`${idPrefix}-hp`}
          name="companyWebsite"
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
        <div className={`field ${errors.fullName ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-fullName`}>Full Name *</label>
          <input
            id={`${idPrefix}-fullName`}
            name="fullName"
            type="text"
            required
            placeholder="Your full name"
            value={form.fullName}
            onChange={(e) => setField("fullName", e.target.value)}
          />
          {errors.fullName && <span className="field-error">{errors.fullName}</span>}
        </div>

        <div className={`field ${errors.email ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-email`}>Email Address *</label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            value={form.email}
            onChange={(e) => setField("email", e.target.value)}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className={`field ${errors.businessName ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-businessName`}>Business Name</label>
          <input
            id={`${idPrefix}-businessName`}
            name="businessName"
            type="text"
            placeholder="Company or studio"
            value={form.businessName}
            onChange={(e) => setField("businessName", e.target.value)}
          />
          {errors.businessName && <span className="field-error">{errors.businessName}</span>}
        </div>

        <div className={`field ${errors.websiteType ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-websiteType`}>Type of Website *</label>
          <select
            id={`${idPrefix}-websiteType`}
            name="websiteType"
            required
            value={form.websiteType}
            onChange={(e) => setField("websiteType", e.target.value)}
          >
            <option value="">Choose a category…</option>
            {WEBSITE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errors.websiteType && <span className="field-error">{errors.websiteType}</span>}
        </div>

        <div className={`field ${errors.budget ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-budget`}>Estimated Budget *</label>
          <select
            id={`${idPrefix}-budget`}
            name="budget"
            required
            value={form.budget}
            onChange={(e) => setField("budget", e.target.value)}
          >
            <option value="">Select a range…</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          {errors.budget && <span className="field-error">{errors.budget}</span>}
        </div>

        <div className={`field ${errors.timeline ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-timeline`}>Preferred Timeline *</label>
          <select
            id={`${idPrefix}-timeline`}
            name="timeline"
            required
            value={form.timeline}
            onChange={(e) => setField("timeline", e.target.value)}
          >
            <option value="">When do you want to launch?</option>
            {TIMELINES.map((tl) => (
              <option key={tl} value={tl}>
                {tl}
              </option>
            ))}
          </select>
          {errors.timeline && <span className="field-error">{errors.timeline}</span>}
        </div>

        <div className={`field span-2 ${errors.referenceUrl ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-referenceUrl`}>Reference Website (Optional)</label>
          <input
            id={`${idPrefix}-referenceUrl`}
            name="referenceUrl"
            type="url"
            placeholder="https://example.com"
            value={form.referenceUrl}
            onChange={(e) => setField("referenceUrl", e.target.value)}
          />
          {errors.referenceUrl && <span className="field-error">{errors.referenceUrl}</span>}
        </div>

        <div className={`field span-2 ${errors.description ? "has-error" : ""}`}>
          <label htmlFor={`${idPrefix}-description`}>Project Description *</label>
          <textarea
            id={`${idPrefix}-description`}
            name="description"
            required
            placeholder="Describe your vision, goals, key functionality and anything we should know…"
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
          />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </div>
      </div>

      <div className="brief-foot">
        <button
          type="submit"
          className={`btn ${tone === "sand" ? "btn--dark" : "btn--primary"}`}
          disabled={submitting}
          data-dither="md"
        >
          {submitting ? "Sending…" : "Start a Custom Project"} <span className="btn-arrow">→</span>
        </button>
        <span className="brief-note">We respond personally within one business day.</span>
      </div>
    </form>
  );
}
