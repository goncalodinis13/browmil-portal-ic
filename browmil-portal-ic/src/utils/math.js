export function isFiniteNumber(n) {
  return Number.isFinite(Number(n));
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}
