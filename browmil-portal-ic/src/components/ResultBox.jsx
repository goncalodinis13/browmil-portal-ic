import React from "react";

export default function ResultBox({ title, children, tone = "neutral" }) {
  return (
    <section className={`result result--${tone}`}>
      <div className="result__title">{title}</div>
      <div className="result__body">{children}</div>
    </section>
  );
}
