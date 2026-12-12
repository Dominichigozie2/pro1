"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  label: string;
  confirmLabel?: string;
  prompt?: string;
  className?: string;
  disabled?: boolean;
};

function SubmitBtn({ label, className }: { label: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? "Working…" : label}
    </button>
  );
}

export function ConfirmButton({
  label,
  confirmLabel = "Confirm",
  prompt = "Sure?",
  className = "adm-btn adm-btn--danger adm-btn--sm",
  disabled = false,
}: Props) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={() => setArmed(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <span className="adm-confirm-inline">
      <span className="adm-confirm-text">{prompt}</span>
      <SubmitBtn label={confirmLabel} className="adm-btn adm-btn--danger adm-btn--xs" />
      <button
        type="button"
        className="adm-btn adm-btn--ghost adm-btn--xs"
        onClick={() => setArmed(false)}
      >
        Cancel
      </button>
    </span>
  );
}
