import { computeIMT } from "./imt.js";

/**
 * Imposto do Selo (crédito) — TGIS:
 * - < 1 ano: 0,04% por mês ou fração
 * - >= 1 e < 5 anos: 0,5%
 * - >= 5 anos: 0,6%
 */
function stampDutyCredit(loanAmount, loanTermYears) {
  const p = Number(loanAmount);
  const y = Number(loanTermYears);

  if (!Number.isFinite(p) || p <= 0) {
    return { seloCreditoValue: 0, seloCreditoRateLabel: "—" };
  }
  if (!Number.isFinite(y) || y <= 0) {
    return { seloCreditoValue: 0, seloCreditoRateLabel: "—" };
  }

  if (y < 1) {
    const months = Math.ceil(y * 12); // mês ou fração
    const tax = p * 0.0004 * months; // 0,04% por mês
    return { seloCreditoValue: tax, seloCreditoRateLabel: `0,04%/mês × ${months}` };
  }

  if (y < 5) {
    return { seloCreditoValue: p * 0.005, seloCreditoRateLabel: "0,5% (1–5 anos)" };
  }

  return { seloCreditoValue: p * 0.006, seloCreditoRateLabel: "0,6% (≥ 5 anos)" };
}

/**
 * Replica o comportamento do simulador original:
 * - IMT (normal vs jovem) com benefício proporcional:
 *    1 proponente => 50% do benefício
 *    2 proponentes => 100% do benefício
 * - IS aquisição (0,8%) também com isenção proporcional (ASSUNÇÃO do simulador):
 *    1 proponente => paga 50%
 *    2 proponentes => paga 0%
 * - IS crédito depende do prazo e NÃO é isentado
 */
export function calcAll({
  region, // "CONTINENTE" | "RA"
  propertyKind, // "HAB_HPP" | "HAB_SECUNDARIA" | "HAB_INVESTIMENTO" | "TERRENO_CONSTRUCAO" | "RUSTICO" | "OUTRO_URBANO"
  propertyValue,
  applyImtJovem,
  eligibleOwnersCount, // 1 | 2
  loanAmount,
  loanTermYears,
}) {
  const price = Number(propertyValue) || 0;
  const loan = Number(loanAmount) || 0;
  const years = Number(loanTermYears) || 30;

  // Map do "propertyKind" do original -> modelo de cálculo IMT
  // (investimento = não HPP; outros urbanos = taxa fixa; rústico = taxa fixa)
  let purpose = "secundaria"; // "hpp" | "secundaria"
  let fixedRate = null;

  if (propertyKind === "HAB_HPP") purpose = "hpp";
  if (propertyKind === "HAB_SECUNDARIA" || propertyKind === "HAB_INVESTIMENTO") purpose = "secundaria";
  if (propertyKind === "TERRENO_CONSTRUCAO" || propertyKind === "OUTRO_URBANO") fixedRate = 0.065;
  if (propertyKind === "RUSTICO") fixedRate = 0.05;

  const baseArgs = {
    value: price,
    region: region === "CONTINENTE" ? "continente" : "ilhas",
    purpose,
    fixedRate,
  };

  // IMT normal (sem jovem)
  const imtNormal = computeIMT({ ...baseArgs, young: false });

  // IMT jovem (100% benefício) — só faz sentido para HPP
  const imtYoung = computeIMT({
    ...baseArgs,
    young: purpose === "hpp" ? true : false,
  });

  // Fração da ISENÇÃO a aplicar (share do benefício):
  // - HPP + IMT Jovem ON:
  //   1 proponente => 50% ; 2 proponentes => 100%
  // - caso contrário: 0
  const jovemShare =
    purpose === "hpp" && applyImtJovem
      ? (eligibleOwnersCount === 1 ? 0.5 : 1)
      : 0;

  // Benefício do IMT = diferença entre normal e jovem
  const benefitIMT = Math.max(0, imtNormal.value - imtYoung.value);

  // IMT final com benefício proporcional
  const imtValue = Math.round(imtNormal.value - benefitIMT * jovemShare);

  const appliedLabelBase =
    purpose === "hpp" && applyImtJovem
      ? (jovemShare === 1 ? "IMT Jovem (100%)" : "IMT Jovem (50%)")
      : "Tabela normal";

  // IS aquisição (Verba 1.1) — 0,8% do preço
  // ASSUNÇÃO do simulador: isenção proporcional igual ao IMT Jovem (share)
  const seloAquisicaoBase = price * 0.008;
  const seloAquisicaoValue = seloAquisicaoBase * (1 - jovemShare);

  // IS do crédito (depende do prazo)
  const selo = stampDutyCredit(loan, years);

  const totalToPay = imtValue + seloAquisicaoValue + selo.seloCreditoValue;

  return {
    totalToPay,

    imtValue,
    imt: {
      appliedBracketLabel: `${imtNormal.appliedBracketLabel} • ${appliedLabelBase}`,
    },

    seloAquisicaoValue,

    seloCreditoValue: selo.seloCreditoValue,
    selo: {
      seloCreditoRateLabel: selo.seloCreditoRateLabel,
    },
  };
}
