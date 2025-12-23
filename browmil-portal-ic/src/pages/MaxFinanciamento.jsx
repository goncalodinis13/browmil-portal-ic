import React, { useMemo, useState } from "react";
import Field from "../components/Field.jsx";
import ResultBox from "../components/ResultBox.jsx";
import { eur, pct } from "../utils/format.js";
import { isFiniteNumber, clamp } from "../utils/math.js";

function toNum(v) {
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

/**
 * MVP: Prestação constante / anuidade
 * NOTA: Limites de DSTI/LTV e prazo por idade são ASSUNÇÕES configuráveis.
 */
function principalFromPayment(payment, annualRatePercent, years) {
  const Pmt = Number(payment);
  const rAnnual = Number(annualRatePercent) / 100;
  const nYears = Number(years);

  if (!Number.isFinite(Pmt) || !Number.isFinite(rAnnual) || !Number.isFinite(nYears)) return NaN;
  if (Pmt <= 0 || nYears <= 0) return 0;

  const n = Math.round(nYears * 12);
  const r = rAnnual / 12;

  if (Math.abs(r) < 1e-12) return Pmt * n;
  return Pmt * (1 - Math.pow(1 + r, -n)) / r;
}

export default function MaxFinanciamento() {
  const [rendimento1, setRendimento1] = useState("2500");
  const [rendimento2, setRendimento2] = useState("0");
  const [outrasPrestacoes, setOutrasPrestacoes] = useState("0");

  const [idadeMaisVelho, setIdadeMaisVelho] = useState("35");
  const [prazoAnos, setPrazoAnos] = useState("30");

  const [tipoImovel, setTipoImovel] = useState("hpp"); // hpp | secundaria
  const [tipoTaxa, setTipoTaxa] = useState("fixa"); // fixa | variavel_mista
  const [tan, setTan] = useState("3.75");

  const [financiamento100, setFinanciamento100] = useState(false);

  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [ltvHpp, setLtvHpp] = useState("0.90");
  const [ltvSecundaria, setLtvSecundaria] = useState("0.80");
  const [dstiFixa, setDstiFixa] = useState("0.50");
  const [dstiVarMista, setDstiVarMista] = useState("0.35");

  const [prazoMaxAte30, setPrazoMaxAte30] = useState("40");
  const [prazoMaxAte35, setPrazoMaxAte35] = useState("37");
  const [prazoMaxAcima35, setPrazoMaxAcima35] = useState("35");

  const [touched, setTouched] = useState({});
  const touch = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const prazoMaximoPorIdade = (idade) => {
    const i = Number(idade) || 0;
    const a = Number(prazoMaxAte30) || 40;
    const b = Number(prazoMaxAte35) || 37;
    const c = Number(prazoMaxAcima35) || 35;
    if (!i) return a;
    if (i <= 30) return a;
    if (i <= 35) return b;
    return c;
  };

  const [avisoPrazo, setAvisoPrazo] = useState("");

  const onIdadeChange = (val) => {
    setIdadeMaisVelho(val);
    const max = prazoMaximoPorIdade(val);

    const p = toNum(prazoAnos);
    if (isFiniteNumber(p) && p > max) {
      setPrazoAnos(String(max));
      setAvisoPrazo(`Prazo ajustado para ${max} anos (assunção configurável).`);
    } else {
      setAvisoPrazo("");
    }
  };

  const onPrazoChange = (val) => {
    if (val === "") {
      setPrazoAnos("");
      setAvisoPrazo("");
      return;
    }
    const max = prazoMaximoPorIdade(idadeMaisVelho);
    const p = Number(val);
    if (Number.isFinite(p) && p > max) {
      setPrazoAnos(String(max));
      setAvisoPrazo(`Prazo ajustado para ${max} anos (assunção configurável).`);
      return;
    }
    setPrazoAnos(val);
    setAvisoPrazo("");
  };

  const errors = useMemo(() => {
    const e = {};

    const r1 = toNum(rendimento1);
    const r2 = toNum(rendimento2);
    const o = toNum(outrasPrestacoes);
    const idade = toNum(idadeMaisVelho);
    const prazo = toNum(prazoAnos);
    const t = toNum(tan);

    const ltv1 = toNum(ltvHpp);
    const ltv2 = toNum(ltvSecundaria);
    const d1 = toNum(dstiFixa);
    const d2 = toNum(dstiVarMista);

    if (!isFiniteNumber(r1) || r1 < 0) e.rendimento1 = "Indica um valor ≥ 0.";
    if (!isFiniteNumber(r2) || r2 < 0) e.rendimento2 = "Indica um valor ≥ 0.";
    if (!isFiniteNumber(o) || o < 0) e.outrasPrestacoes = "Indica um valor ≥ 0.";

    if (!isFiniteNumber(idade) || idade < 18) e.idadeMaisVelho = "Indica idade ≥ 18.";
    if (!isFiniteNumber(prazo) || prazo <= 0) e.prazoAnos = "Indica prazo > 0.";

    const max = prazoMaximoPorIdade(idadeMaisVelho);
    if (isFiniteNumber(prazo) && prazo > max) e.prazoAnos = `Máx. ${max} anos (assunção).`;

    if (!isFiniteNumber(t) || t <= 0 || t > 30) e.tan = "Indica TAN (%) entre 0.1 e 30.";

    if (!isFiniteNumber(ltv1) || ltv1 <= 0 || ltv1 > 1) e.ltvHpp = "Indica LTV entre 0.01 e 1.00.";
    if (!isFiniteNumber(ltv2) || ltv2 <= 0 || ltv2 > 1) e.ltvSecundaria = "Indica LTV entre 0.01 e 1.00.";
    if (!isFiniteNumber(d1) || d1 <= 0 || d1 > 1) e.dstiFixa = "Indica DSTI entre 0.01 e 1.00.";
    if (!isFiniteNumber(d2) || d2 <= 0 || d2 > 1) e.dstiVarMista = "Indica DSTI entre 0.01 e 1.00.";

    if (isFiniteNumber(r1) && isFiniteNumber(r2) && isFiniteNumber(o) && o > (r1 + r2)) {
      e.outrasPrestacoes = "Outras prestações não podem exceder o rendimento total.";
    }

    return e;
  }, [
    rendimento1, rendimento2, outrasPrestacoes,
    idadeMaisVelho, prazoAnos, tan,
    ltvHpp, ltvSecundaria, dstiFixa, dstiVarMista,
    prazoMaxAte30, prazoMaxAte35, prazoMaxAcima35
  ]);

  const hasErrors = Object.keys(errors).length > 0;

  const results = useMemo(() => {
    if (hasErrors) return null;

    const r1 = toNum(rendimento1);
    const r2 = toNum(rendimento2);
    const o = toNum(outrasPrestacoes);

    const rendaTotal = r1 + r2;

    const dsti = (tipoTaxa === "fixa" ? toNum(dstiFixa) : toNum(dstiVarMista));
    const prestacaoMax = Math.max(0, rendaTotal * dsti - o);

    const tanNum = toNum(tan);
    const prazo = toNum(prazoAnos);

    const financiamentoCapacidade = principalFromPayment(prestacaoMax, tanNum, prazo);

    const ltv = (tipoImovel === "hpp" ? toNum(ltvHpp) : toNum(ltvSecundaria));
    const ltvEfetivo = financiamento100 ? 1.0 : ltv;

    const valorImovelMax = ltvEfetivo > 0 ? (financiamentoCapacidade / ltvEfetivo) : 0;
    const entradaMin = Math.max(0, valorImovelMax - financiamentoCapacidade);

    const avisos = [];
    if (prestacaoMax <= 0) avisos.push("A prestação máxima calculada ficou ≤ 0 (ver rendimentos/prestações).");
    if (financiamento100) avisos.push("Financiamento a 100% está ativo (ASSUNÇÃO/uso interno).");
    if (tipoTaxa !== "fixa") avisos.push("DSTI aplicado para taxa variável/mista (assunção configurável).");

    return {
      rendaTotal,
      dsti,
      prestacaoMax,
      tanNum,
      prazo,
      financiamentoCapacidade,
      ltvEfetivo,
      valorImovelMax,
      entradaMin,
      avisos,
    };
  }, [
    hasErrors,
    rendimento1, rendimento2, outrasPrestacoes,
    tipoTaxa, dstiFixa, dstiVarMista,
    tan, prazoAnos,
    tipoImovel, ltvHpp, ltvSecundaria,
    financiamento100
  ]);

  return (
    <div className="stack">
      <div className="pageHead">
        <h1 className="h1">Simulador • Valores Máximos de Financiamento</h1>
        <p className="lead">Cálculo interno com parâmetros configuráveis. Resultados indicativos para triagem.</p>
      </div>

      <div className="twoCol">
        <section className="panel">
          <div className="panel__title">Dados</div>

          <Field label="Rendimento líquido mensal (Titular 1)" hint="EUR/mês" error={touched.rendimento1 ? errors.rendimento1 : null}>
            <input className="input" value={rendimento1} onChange={(e) => setRendimento1(e.target.value)} onBlur={touch("rendimento1")} inputMode="decimal" />
          </Field>

          <Field label="Rendimento líquido mensal (Titular 2)" hint="EUR/mês" error={touched.rendimento2 ? errors.rendimento2 : null}>
            <input className="input" value={rendimento2} onChange={(e) => setRendimento2(e.target.value)} onBlur={touch("rendimento2")} inputMode="decimal" />
          </Field>

          <Field label="Outras prestações mensais" hint="EUR/mês" error={touched.outrasPrestacoes ? errors.outrasPrestacoes : null}>
            <input className="input" value={outrasPrestacoes} onChange={(e) => setOutrasPrestacoes(e.target.value)} onBlur={touch("outrasPrestacoes")} inputMode="decimal" />
          </Field>

          <div className="hr" />
          <div className="panel__title">Crédito</div>

          <div className="row2">
            <Field label="Idade do mais velho" hint="anos" error={touched.idadeMaisVelho ? errors.idadeMaisVelho : null}>
              <input className="input" value={idadeMaisVelho} onChange={(e) => onIdadeChange(e.target.value)} onBlur={touch("idadeMaisVelho")} inputMode="numeric" />
            </Field>

            <Field label="Prazo" hint="anos" error={touched.prazoAnos ? errors.prazoAnos : null}>
              <input className="input" value={prazoAnos} onChange={(e) => onPrazoChange(e.target.value)} onBlur={touch("prazoAnos")} inputMode="numeric" />
            </Field>
          </div>

          {avisoPrazo ? <div className="inlineWarn">{avisoPrazo}</div> : null}

          <div className="row2">
            <Field label="Tipo de taxa" hint="influencia DSTI (assunção)">
              <select className="input" value={tipoTaxa} onChange={(e) => setTipoTaxa(e.target.value)}>
                <option value="fixa">Fixa</option>
                <option value="variavel_mista">Variável / Mista</option>
              </select>
            </Field>

            <Field label="TAN anual" hint="%" error={touched.tan ? errors.tan : null}>
              <input className="input" value={tan} onChange={(e) => setTan(e.target.value)} onBlur={touch("tan")} inputMode="decimal" />
            </Field>
          </div>

          <div className="row2">
            <Field label="Tipo de imóvel" hint="influencia LTV (assunção)">
              <select className="input" value={tipoImovel} onChange={(e) => setTipoImovel(e.target.value)}>
                <option value="hpp">Habitação Própria Permanente</option>
                <option value="secundaria">Habitação Secundária / Investimento</option>
              </select>
            </Field>

            <div className="field">
              <div className="field__head">
                <div className="field__label">Financiamento 100%</div>
                <div className="field__hint">ASSUNÇÃO / uso interno</div>
              </div>
              <label className="check">
                <input type="checkbox" checked={financiamento100} onChange={(e) => setFinanciamento100(e.target.checked)} />
                <span>Permitir LTV=100%</span>
              </label>
            </div>
          </div>

          <button className="btn btn--ghost" onClick={() => setAdvancedOpen((v) => !v)}>
            {advancedOpen ? "—" : "+"} Parâmetros (assunções)
          </button>

          {advancedOpen && (
            <div className="panelSub">
              <div className="muted" style={{ marginBottom: 10 }}>
                Estes valores são <strong>assunções</strong> para parametrização interna.
              </div>

              <div className="row2">
                <Field label="LTV HPP" hint="ex.: 0.90" error={touched.ltvHpp ? errors.ltvHpp : null}>
                  <input className="input" value={ltvHpp} onChange={(e) => setLtvHpp(e.target.value)} onBlur={touch("ltvHpp")} inputMode="decimal" />
                </Field>

                <Field label="LTV Secundária" hint="ex.: 0.80" error={touched.ltvSecundaria ? errors.ltvSecundaria : null}>
                  <input className="input" value={ltvSecundaria} onChange={(e) => setLtvSecundaria(e.target.value)} onBlur={touch("ltvSecundaria")} inputMode="decimal" />
                </Field>
              </div>

              <div className="row2">
                <Field label="DSTI taxa fixa" hint="ex.: 0.50" error={touched.dstiFixa ? errors.dstiFixa : null}>
                  <input className="input" value={dstiFixa} onChange={(e) => setDstiFixa(e.target.value)} onBlur={touch("dstiFixa")} inputMode="decimal" />
                </Field>

                <Field label="DSTI variável/mista" hint="ex.: 0.35" error={touched.dstiVarMista ? errors.dstiVarMista : null}>
                  <input className="input" value={dstiVarMista} onChange={(e) => setDstiVarMista(e.target.value)} onBlur={touch("dstiVarMista")} inputMode="decimal" />
                </Field>
              </div>

              <div className="hr" />

              <div className="panel__title" style={{ marginBottom: 8 }}>Prazo máximo por idade (ASSUNÇÃO)</div>
              <div className="row3">
                <Field label="≤ 30 anos" hint="anos">
                  <input className="input" value={prazoMaxAte30} onChange={(e) => setPrazoMaxAte30(e.target.value)} inputMode="numeric" />
                </Field>
                <Field label="31–35 anos" hint="anos">
                  <input className="input" value={prazoMaxAte35} onChange={(e) => setPrazoMaxAte35(e.target.value)} inputMode="numeric" />
                </Field>
                <Field label="> 35 anos" hint="anos">
                  <input className="input" value={prazoMaxAcima35} onChange={(e) => setPrazoMaxAcima35(e.target.value)} inputMode="numeric" />
                </Field>
              </div>
            </div>
          )}

          <div className="note">
            <strong>Nota:</strong> resultados indicativos. Critérios reais variam por banco e perfil.
          </div>
        </section>

        <section className="panel">
          <div className="panel__title">Resultados</div>

          {hasErrors ? (
            <ResultBox title="Corrigir dados" tone="warn">
              <ul className="list">
                {Object.values(errors).map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </ResultBox>
          ) : results ? (
            <>
              <ResultBox title="Rendimento total (agregado)">
                <div className="bigNumber">{eur(results.rendaTotal)}</div>
              </ResultBox>

              <ResultBox title="Taxa de esforço (DSTI) aplicada">
                <div className="bigNumber">{pct(clamp(results.dsti, 0, 1), 0)}</div>
                <div className="muted">Assunção configurável em “Parâmetros”.</div>
              </ResultBox>

              <ResultBox title="Prestação máxima estimada" tone="ok">
                <div className="bigNumber">{eur(results.prestacaoMax)}</div>
                <div className="muted">já desconta outras prestações.</div>
              </ResultBox>

              <ResultBox title="Financiamento máximo estimado (por capacidade)" tone="ok">
                <div className="bigNumber">{eur(results.financiamentoCapacidade)}</div>
                <div className="muted">TAN {results.tanNum}% • prazo {results.prazo} anos</div>
              </ResultBox>

              <ResultBox title="Valor máximo do imóvel (por LTV)">
                <div className="bigNumber">{eur(results.valorImovelMax)}</div>
                <div className="muted">LTV aplicado: {pct(results.ltvEfetivo, 0)}</div>
              </ResultBox>

              <ResultBox title="Entrada mínima estimada" tone="warn">
                <div className="bigNumber">{eur(results.entradaMin)}</div>
              </ResultBox>

              {results.avisos?.length ? (
                <div className="note">
                  <strong>Avisos:</strong>
                  <ul className="list">
                    {results.avisos.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
