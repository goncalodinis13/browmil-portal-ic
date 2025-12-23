import React, { useMemo, useState } from "react";
import Field from "../components/Field.jsx";
import ResultBox from "../components/ResultBox.jsx";
import { eur, pct } from "../utils/format.js";
import { isFiniteNumber } from "../utils/math.js";

function toNum(v) {
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

export default function MaisValias() {
  const [form, setForm] = useState({
    valorCompra: "150000",
    valorVenda: "220000",
    despesasDedutiveis: "8000",
    percentTributavel: "50", // ASSUNÇÃO (editável)
  });

  const [touched, setTouched] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const touch = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const errors = useMemo(() => {
    const e = {};
    const c = toNum(form.valorCompra);
    const v = toNum(form.valorVenda);
    const d = toNum(form.despesasDedutiveis);
    const pt = toNum(form.percentTributavel);

    if (!isFiniteNumber(c) || c <= 0) e.valorCompra = "Indica um valor de compra > 0.";
    if (!isFiniteNumber(v) || v <= 0) e.valorVenda = "Indica um valor de venda > 0.";
    if (!isFiniteNumber(d) || d < 0) e.despesasDedutiveis = "Despesas: indica um valor ≥ 0.";
    if (!isFiniteNumber(pt) || pt < 0 || pt > 100) e.percentTributavel = "Indica uma % entre 0 e 100.";

    return e;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;

  const calc = useMemo(() => {
    if (hasErrors) return null;

    const compra = toNum(form.valorCompra);
    const venda = toNum(form.valorVenda);
    const despesas = toNum(form.despesasDedutiveis);
    const pt = toNum(form.percentTributavel) / 100;

    const maisValiaBruta = venda - compra - despesas;
    const baseTributavelIndicativa = Math.max(0, maisValiaBruta) * pt;

    return { maisValiaBruta, baseTributavelIndicativa, pt };
  }, [form, hasErrors]);

  return (
    <div className="stack">
      <div className="pageHead">
        <h1 className="h1">Simulador • Mais-Valias (simples)</h1>
        <p className="lead">
          Estimativa rápida e indicativa. Não substitui aconselhamento fiscal.
        </p>
      </div>

      <div className="twoCol">
        <section className="panel">
          <div className="panel__title">Dados</div>

          <Field label="Valor de compra" hint="EUR" error={touched.valorCompra ? errors.valorCompra : null}>
            <input className="input" value={form.valorCompra} onChange={set("valorCompra")} onBlur={touch("valorCompra")} inputMode="decimal" placeholder="ex.: 150000" />
          </Field>

          <Field label="Valor de venda" hint="EUR" error={touched.valorVenda ? errors.valorVenda : null}>
            <input className="input" value={form.valorVenda} onChange={set("valorVenda")} onBlur={touch("valorVenda")} inputMode="decimal" placeholder="ex.: 220000" />
          </Field>

          <Field
            label="Despesas dedutíveis (estimativa)"
            hint="EUR (depende do caso)"
            error={touched.despesasDedutiveis ? errors.despesasDedutiveis : null}
          >
            <input className="input" value={form.despesasDedutiveis} onChange={set("despesasDedutiveis")} onBlur={touch("despesasDedutiveis")} inputMode="decimal" placeholder="ex.: 8000" />
          </Field>

          <div className="hr" />

          <div className="panel__title">Assunção (editável)</div>
          <Field
            label="% da mais-valia considerada para base tributável"
            hint="ASSUNÇÃO — por defeito 50%"
            error={touched.percentTributavel ? errors.percentTributavel : null}
          >
            <input className="input" value={form.percentTributavel} onChange={set("percentTributavel")} onBlur={touch("percentTributavel")} inputMode="decimal" placeholder="ex.: 50" />
          </Field>

          <div className="note">
            <strong>Aviso legal:</strong> Simulação indicativa, não substitui aconselhamento fiscal.
          </div>
        </section>

        <section className="panel">
          <div className="panel__title">Resultados</div>

          {hasErrors ? (
            <ResultBox title="Corrigir dados" tone="warn">
              <ul className="list">
                {Object.values(errors).map((msg, idx) => <li key={idx}>{msg}</li>)}
              </ul>
            </ResultBox>
          ) : calc ? (
            <>
              <ResultBox title="Mais-valia bruta estimada">
                <div className="bigNumber">{eur(calc.maisValiaBruta)}</div>
                <div className="muted">Cálculo simples: venda − compra − despesas.</div>
              </ResultBox>

              <ResultBox title="Base tributável indicativa (assunção)" tone="ok">
                <div className="bigNumber">{eur(calc.baseTributavelIndicativa)}</div>
                <div className="muted">Percentagem aplicada: {pct(calc.pt)}.</div>
              </ResultBox>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
