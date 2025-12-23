import React from "react";

function toNum(raw) {
  const n = Number(String(raw).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}

export function NumberInput({ value, onChange, placeholder, suffix, disabled }) {
  return (
    <div className={`numInput ${disabled ? "numInput--disabled" : ""}`}>
      <input
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value, toNum(e.target.value))}
        placeholder={placeholder}
        inputMode="decimal"
        disabled={disabled}
      />
      {suffix ? <div className="numInput__suffix">{suffix}</div> : null}
    </div>
  );
}
