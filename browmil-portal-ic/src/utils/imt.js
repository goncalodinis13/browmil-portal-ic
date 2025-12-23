function taxFromBrackets(value, brackets) {
  const v = Number(value);
  if (!Number.isFinite(v) || v <= 0) return { value: 0, label: "—" };

  for (const b of brackets) {
    if ("flatRate" in b) {
      if (v >= b.from) return { value: Math.max(0, v * b.flatRate), label: `Taxa única ${Math.round(b.flatRate * 10000) / 100}%` };
      continue;
    }
    if (v <= b.upTo) {
      const val = Math.max(0, v * b.rate - b.deduction);
      const label = `${Math.round((b.prevUpTo ?? 0))} – ${Math.round(b.upTo)}`;
      return { value: val, label };
    }
  }

  const last = brackets[brackets.length - 1];
  if (last?.flatRate && v >= last.from) return { value: v * last.flatRate, label: `Taxa única ${Math.round(last.flatRate * 10000) / 100}%` };
  return { value: 0, label: "—" };
}

// CONTINENTE (HPP / Secundária) — mantém o que já tínhamos, mas com “prevUpTo” p/ label
const CONT_HPP = [
  { upTo: 104261, rate: 0.0, deduction: 0, prevUpTo: 0 },
  { upTo: 142618, rate: 0.02, deduction: 2085.22, prevUpTo: 104261 },
  { upTo: 194458, rate: 0.05, deduction: 6363.76, prevUpTo: 142618 },
  { upTo: 324058, rate: 0.07, deduction: 10252.92, prevUpTo: 194458 },
  { upTo: 648022, rate: 0.08, deduction: 13493.5, prevUpTo: 324058 },
  { from: 648022, flatRate: 0.06 },
  { from: 1128287, flatRate: 0.075 },
];

const CONT_HPP_JOVEM = [
  { upTo: 324058, rate: 0.0, deduction: 0, prevUpTo: 0 },
  { upTo: 648022, rate: 0.08, deduction: 25924.64, prevUpTo: 324058 },
  { from: 648022, flatRate: 0.06 },
  { from: 1128287, flatRate: 0.075 },
];

const CONT_HAB = [
  { upTo: 104261, rate: 0.01, deduction: 0, prevUpTo: 0 },
  { upTo: 142618, rate: 0.02, deduction: 1042.61, prevUpTo: 104261 },
  { upTo: 194458, rate: 0.05, deduction: 5321.15, prevUpTo: 142618 },
  { upTo: 324058, rate: 0.07, deduction: 9210.31, prevUpTo: 194458 },
  { upTo: 621501, rate: 0.08, deduction: 12450.89, prevUpTo: 324058 },
  { from: 621501, flatRate: 0.06 },
  { from: 1128287, flatRate: 0.075 },
];

// ILHAS (RA)
const ILHAS_HPP = [
  { upTo: 130326, rate: 0.0, deduction: 0, prevUpTo: 0 },
  { upTo: 178273, rate: 0.02, deduction: 2606.52, prevUpTo: 130326 },
  { upTo: 243073, rate: 0.05, deduction: 7954.71, prevUpTo: 178273 },
  { upTo: 405073, rate: 0.07, deduction: 12816.17, prevUpTo: 243073 },
  { upTo: 810028, rate: 0.08, deduction: 16866.90, prevUpTo: 405073 },
  { from: 810028, flatRate: 0.06 },
  { from: 1410359, flatRate: 0.075 },
];

const ILHAS_HPP_JOVEM = [
  { upTo: 405073, rate: 0.0, deduction: 0, prevUpTo: 0 },
  { upTo: 810028, rate: 0.08, deduction: 32405.8, prevUpTo: 405073 },
  { from: 810028, flatRate: 0.06 },
  { from: 1410359, flatRate: 0.075 },
];

const ILHAS_HAB = [
  { upTo: 130326, rate: 0.01, deduction: 0, prevUpTo: 0 },
  { upTo: 178273, rate: 0.02, deduction: 1303.26, prevUpTo: 130326 },
  { upTo: 243073, rate: 0.05, deduction: 6651.45, prevUpTo: 178273 },
  { upTo: 405073, rate: 0.07, deduction: 11512.91, prevUpTo: 243073 },
  { upTo: 776876, rate: 0.08, deduction: 15563.64, prevUpTo: 405073 },
  { from: 776876, flatRate: 0.06 },
  { from: 1410359, flatRate: 0.075 },
];

export function computeIMT({ value, region, purpose, young, eligibleOwnersCount, fixedRate }) {
  const v = Number(value);
  if (!Number.isFinite(v) || v <= 0) return { value: 0, appliedBracketLabel: "—" };

  // Taxas fixas (terrenos/outros urbanos/rústicos)
  if (Number.isFinite(fixedRate) && fixedRate > 0) {
    const val = Math.max(0, v * fixedRate);
    return { value: Math.round(val), appliedBracketLabel: `Taxa fixa ${Math.round(fixedRate * 1000) / 10}%` };
  }

  const isIlhas = region === "ilhas";
  const isHpp = purpose === "hpp";

  // IMT Jovem (simplificado): no original há lógica de quotas/1 ou 2 proponentes.
  // Para manter o teu “visual original”, continuamos a mostrar o nº de proponentes no resumo,
  // mas aqui aplicamos a tabela jovem diretamente (como antes).
  // (Se quiseres depois, eu replico a lógica de “quotas 50/50 e isenção parcial” também.)
  const table = isHpp
    ? (young ? (isIlhas ? ILHAS_HPP_JOVEM : CONT_HPP_JOVEM) : (isIlhas ? ILHAS_HPP : CONT_HPP))
    : (isIlhas ? ILHAS_HAB : CONT_HAB);

  const res = taxFromBrackets(v, table);
  return { value: Math.round(res.value), appliedBracketLabel: res.label };
}
