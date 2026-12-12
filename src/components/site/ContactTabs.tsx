"use client";

import { useState } from "react";
import { ContactForm } from "./ContactForm";
import { CustomRequestForm } from "./CustomRequestForm";

export function ContactTabs({ initialTab = "message" }: { initialTab?: "message" | "custom" }) {
  const [tab, setTab] = useState<"message" | "custom">(initialTab);

  return (
    <div className="panel-box">
      <div className="flex gap-m wrap" style={{ paddingBottom: 20, borderBottom: "1px solid var(--sand-12)", marginBottom: 16 }} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "message"}
          className={`ribbon-tab ${tab === "message" ? "is-active" : ""}`}
          onClick={() => setTab("message")}
        >
          General Inquiry
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "custom"}
          className={`ribbon-tab ${tab === "custom" ? "is-active" : ""}`}
          onClick={() => setTab("custom")}
        >
          Custom Website Project
        </button>
      </div>

      {tab === "custom" ? <CustomRequestForm idPrefix="contact-custom" /> : <ContactForm />}
    </div>
  );
}
