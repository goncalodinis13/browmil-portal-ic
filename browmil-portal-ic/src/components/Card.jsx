import React from "react";

export function Card({ title, subtitle, right, children }) {
  return (
    <section className="panel">
      <div className="cardHead">
        <div>
          {title ? <div className="panel__title" style={{ marginBottom: 4 }}>{title}</div> : null}
          {subtitle ? <div className="muted">{subtitle}</div> : null}
        </div>
        {right ? <div className="cardHead__right">{right}</div> : null}
      </div>

      <div style={{ marginTop: 12 }}>{children}</div>
    </section>
  );
}
