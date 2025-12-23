import React from "react";

export default function CardMenu({ icon, title, description, badge, onClick }) {
  return (
    <button className="card" type="button" onClick={onClick}>
      <div className="card__top">
        <div className="card__icon" aria-hidden="true">
          {icon}
        </div>
        {badge ? <div className="badge">{badge}</div> : null}
      </div>

      <div className="card__title">{title}</div>
      <div className="card__desc">{description}</div>
      <div className="card__cta">Abrir →</div>
    </button>
  );
}
