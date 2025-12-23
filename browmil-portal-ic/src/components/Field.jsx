import React from "react";

export default function Field({ label, hint, error, children }) {
  return (
    <div className="field">
      <div className="field__head">
        <div className="field__label">{label}</div>
        {hint ? <div className="field__hint">{hint}</div> : null}
      </div>

      {children}

      {error ? <div className="field__error">{error}</div> : null}
    </div>
  );
}
