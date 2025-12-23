import React, { useEffect, useMemo, useState } from "react";
import { Card } from "../components/Card.jsx";
import Field from "../components/Field.jsx";
import { NumberInput } from "../components/NumberInput.jsx";
import { Select } from "../components/Select.jsx";
import { eur } from "../utils/format.js";
import { calcAll } from "../utils/impostos_calc.js";
import { validateInputs } from "../utils/impostos_validate.js";

const PROPERTY_OPTIONS = [
  { value: "HAB_HPP", label: "Habitação própria e permanente (HPP)", hint: "IMT por tabela HPP (pode aplicar IMT Jovem)." },
  { value: "HAB_SECUNDARIA", label: "Habitação secundária", hint: "IMT por tabela habitação (não HPP)." },
  { value: "HAB_INVESTIMENTO", label: "Imóvel para investimento/arrendamento", hint: "Regra geral: como habitação não HPP." },
  { value: "TERRENO_CONSTRUCAO", label: "Terreno para construção", hint: "IMT taxa fixa (outros urbanos)." },
  { value: "RUSTICO", label: "Prédio rústico", hint: "IMT taxa fixa rústico." },
  { value: "OUTRO_URBANO", label: "Outro prédio urbano (não habitação)", hint: "IMT taxa fixa (outros urbanos)." }
];

function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`switch ${checked ? "switch--on" : "switch--off"}`}
    >
      <span className={`switch__dot ${checked ? "switch__dot--on" : "switch__dot--off"}`} />
    </button>
  );
}

function RadioPill({ value, selected, onChange, label }) {
  const active = value === selected;
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`pill ${active ? "pill--on" : "pill--off"}`}
    >
      <span className={`pill__dot ${active ? "pill__dot--on" : "pill__dot--off"}`} />
      {label}
    </button>
  );
}

function roundToEuro(n) {
  return Math.round(n);
}

function buildResumo(params) {
  const fmt = (n) => eur(n);

  const lines = [
    `Simulação de compra de imóvel — Portugal`,
    "",
    `Regime: ${params.region === "CONTINENTE" ? "Continente" : "Regiões Autónomas (Açores/Madeira)"}`,
    `Tipo: ${params.kindLabel}`,
    "",
    `Preço do imóvel: ${fmt(params.price)}`,
    `Financiamento: ${fmt(params.loan)}`,
    `Prazo: ${params.term} anos`,
    "",
    `IMT: ${fmt(params.imt)}`,
    `Imposto de Selo (aquisição): ${fmt(params.seloAquisicao)}`,
    `Imposto de Selo do crédito: ${fmt(params.seloCredito)}`,
    "",
    `Total a pagar (impostos): ${fmt(params.total)}`,
    "",
    params.applyImtJovem
      ? `IMT Jovem: SIM (estimativa) • Proponentes com isenção: ${params.eligibleOwnersCount}`
      : `IMT Jovem: NÃO`,
    "",
    "Nota: simulação indicativa. Benefícios fiscais e valores sujeitos a confirmação."
  ];

  return lines.join("\n");
}

export default function Impostos() {
  const fmt = (n) => eur(n);

  const [region, setRegion] = useState("CONTINENTE");
  const [propertyKind, setPropertyKind] = useState("HAB_HPP");

  const [propertyValueRaw, setPropertyValueRaw] = useState("300000");
  const [propertyValue, setPropertyValue] = useState(300000);

  // Benefícios (simplificado)
  const [applyImtJovem, setApplyImtJovem] = useState(false);
  const [eligibleOwnersCount, setEligibleOwnersCount] = useState(2);

  // Financiamento
  const [financing100, setFinancing100] = useState(false);
  const [loanAuto90, setLoanAuto90] = useState(true);

  const [loanRaw, setLoanRaw] = useState(String(roundToEuro(0.9 * 300000)));
  const [loanAmount, setLoanAmount] = useState(roundToEuro(0.9 * 300000));

  const [loanTermRaw, setLoanTermRaw] = useState("30");
  const [loanTermYears, setLoanTermYears] = useState(30);

  // Regra: se 100% ON -> financiamento = preço
  useEffect(() => {
    if (!Number.isFinite(propertyValue) || propertyValue <= 0) return;

    if (financing100) {
      const v = roundToEuro(propertyValue);
      setLoanAmount(v);
      setLoanRaw(String(v));
      return;
    }

    // 100% OFF -> default = 90% do preço (mas só auto-atualiza se loanAuto90 estiver true)
    if (loanAuto90) {
      const v = roundToEuro(propertyValue * 0.9);
      setLoanAmount(v);
      setLoanRaw(String(v));
    }
  }, [propertyValue, financing100, loanAuto90]);

  // Quando liga/desliga 100%:
  useEffect(() => {
    if (financing100) setLoanAuto90(false);
    else setLoanAuto90(true);
  }, [financing100]);

  const results = useMemo(() => {
    return calcAll({
      region,
      propertyKind,
      propertyValue: Number.isFinite(propertyValue) ? propertyValue : 0,

      applyImtJovem,
      eligibleOwnersCount: eligibleOwnersCount === 1 ? 1 : 2,

      loanAmount: Number.isFinite(loanAmount) ? loanAmount : 0,
      loanTermYears: Number.isFinite(loanTermYears) ? loanTermYears : 30
    });
  }, [region, propertyKind, propertyValue, applyImtJovem, eligibleOwnersCount, loanAmount, loanTermYears]);

  const warnings = useMemo(() => {
    const ws = validateInputs({ propertyValue, loanAmount });

    if (applyImtJovem && propertyKind !== "HAB_HPP") {
      ws.push({
        id: "imtjovem-not-hpp",
        title: "IMT Jovem selecionado, mas o tipo de imóvel não é HPP.",
        detail: "Nesta versão simplificada, o benefício só é aplicado para HPP."
      });
    }

    return ws;
  }, [propertyValue, loanAmount, applyImtJovem, propertyKind]);

  const kindLabel = PROPERTY_OPTIONS.find((x) => x.value === propertyKind)?.label ?? propertyKind;
  const kindHint = PROPERTY_OPTIONS.find((x) => x.value === propertyKind)?.hint;

  const resumo = useMemo(() => {
    return buildResumo({
      region,
      kindLabel,
      price: propertyValue || 0,
      loan: loanAmount || 0,
      term: loanTermYears || 0,
      imt: results.imtValue,
      seloAquisicao: results.seloAquisicaoValue,
      seloCredito: results.seloCreditoValue,
      total: results.totalToPay,
      applyImtJovem,
      eligibleOwnersCount: eligibleOwnersCount === 1 ? 1 : 2
    });
  }, [
    region,
    kindLabel,
    propertyValue,
    loanAmount,
    loanTermYears,
    results.imtValue,
    results.seloAquisicaoValue,
    results.seloCreditoValue,
    results.totalToPay,
    applyImtJovem,
    eligibleOwnersCount
  ]);

  return (
    <div className="stack">
      <div className="pageHead">
        <h1 className="h1">Simulador de Despesas de Compra — Portugal</h1>
        <p className="lead">Estimativa offline (IMT + Imposto de Selo). Benefícios: sujeito a confirmação.</p>
      </div>

      <div className="twoCol">
        {/* Inputs */}
        <div className="stack">
          <Card title="Dados do imóvel" subtitle="Preenche os dados base.">
            <div className="stack" style={{ gap: 14 }}>
              <Field label="Regime / Localização" hint="Apenas porque altera as tabelas de IMT (Continente vs RA).">
                <Select
                  value={region}
                  onChange={setRegion}
                  options={[
                    { value: "CONTINENTE", label: "Continente" },
                    { value: "RA", label: "Regiões Autónomas (Açores/Madeira)" }
                  ]}
                />
              </Field>

              <Field label="Tipo de imóvel" hint={kindHint}>
                <Select
                  value={propertyKind}
                  onChange={setPropertyKind}
                  options={PROPERTY_OPTIONS.map((x) => ({ value: x.value, label: x.label }))}
                />
              </Field>

              <Field label="Preço do imóvel (€)" hint={fmt(propertyValue || 0)}>
                <NumberInput
                  value={propertyValueRaw}
                  onChange={(raw, num) => {
                    setPropertyValueRaw(raw);
                    if (num !== undefined) setPropertyValue(num);
                  }}
                  placeholder="Ex.: 300000"
                  suffix="€"
                />
              </Field>
            </div>
          </Card>

          <Card title="Benefícios" subtitle="Simplificado.">
            <div className="stack" style={{ gap: 14 }}>
              <div className="rowBetween">
                <div className="strong">IMT Jovem?</div>
                <Switch checked={applyImtJovem} onChange={setApplyImtJovem} />
              </div>

              {applyImtJovem ? (
                <div className="stack" style={{ gap: 10 }}>
                  <div className="strong">Quantos proponentes têm isenção?</div>
                  <div className="rowPills">
                    <RadioPill value={1} selected={eligibleOwnersCount} onChange={setEligibleOwnersCount} label="1" />
                    <RadioPill value={2} selected={eligibleOwnersCount} onChange={setEligibleOwnersCount} label="2" />
                  </div>
                  <div className="muted">
                    Assunção: considera quotas 50/50 e aplica a isenção apenas às quotas elegíveis (estimativa).
                  </div>
                </div>
              ) : null}
            </div>
          </Card>

          <Card title="Financiamento" subtitle="O IS do crédito depende do prazo.">
            <div className="stack" style={{ gap: 14 }}>
              <div className="rowBetween">
                <div className="strong">Financiamento a 100%?</div>
                <Switch checked={financing100} onChange={setFinancing100} />
              </div>

              <Field
                label="Valor do financiamento (€)"
                hint={
                  financing100
                    ? "Com 100% ativo, o financiamento é automaticamente igual ao preço do imóvel."
                    : "Por defeito, assume 90% do preço (podes editar)."
                }
              >
                <NumberInput
                  value={loanRaw}
                  disabled={financing100}
                  onChange={(raw, num) => {
                    setLoanRaw(raw);
                    setLoanAuto90(false);
                    if (num !== undefined) setLoanAmount(num);
                  }}
                  placeholder="Ex.: 270000"
                  suffix="€"
                />
              </Field>

              <Field label="Prazo do crédito (anos)">
                <NumberInput
                  value={loanTermRaw}
                  onChange={(raw, num) => {
                    setLoanTermRaw(raw);
                    if (num !== undefined) setLoanTermYears(num);
                  }}
                  placeholder="Ex.: 30"
                  suffix="anos"
                />
              </Field>
            </div>
          </Card>
        </div>

        {/* Results */}
        <div className="stack">
          <Card title="Resultados da simulação">
            <div className="kpiGrid">
              <div className="kpi kpi--primary">
                <div className="kpi__title">TOTAL A PAGAR</div>
                <div className="kpi__value">{fmt(results.totalToPay)}</div>
                <div className="kpi__sub">IMT + IS aquisição + IS crédito</div>
              </div>

              <div className="kpi">
                <div className="kpi__title">IMT</div>
                <div className="kpi__value">{fmt(results.imtValue)}</div>
                <div className="kpi__sub">{results.imt.appliedBracketLabel}</div>
              </div>

              <div className="kpi">
                <div className="kpi__title">IMPOSTO DE SELO</div>
                <div className="kpi__value">{fmt(results.seloAquisicaoValue)}</div>
                <div className="kpi__sub">Aquisição (Verba 1.1)</div>
              </div>

              <div className="kpi">
                <div className="kpi__title">IMPOSTO DE SELO DO CRÉDITO</div>
                <div className="kpi__value">{fmt(results.seloCreditoValue)}</div>
                <div className="kpi__sub">{results.selo.seloCreditoRateLabel}</div>
              </div>
            </div>
          </Card>

          <Card
            title="Resumo"
            subtitle="Texto pronto para enviar ao cliente"
            right={
              <button
                className="btn"
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(resumo);
                  alert("Resumo copiado para a área de transferência");
                }}
              >
                Copiar resumo
              </button>
            }
          >
            <textarea className="input textarea" readOnly value={resumo} />
          </Card>

          {warnings.length ? (
            <Card title="Avisos" subtitle="Validações e alertas (não bloqueiam).">
              <div className="stack" style={{ gap: 10 }}>
                {warnings.map((w) => (
                  <div key={w.id} className="warning">
                    <div className="warning__title">{w.title}</div>
                    {w.detail ? <div className="warning__detail">{w.detail}</div> : null}
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
